import * as crypto from 'crypto';
import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';
import { sendPasswordResetEmail } from './emailService';

const APP_URL = process.env.APP_URL || 'http://localhost:5173';
const TOKEN_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  if (!/[^A-Za-z0-9]/.test(password)) return 'Password must contain at least one special character.';
  return null;
}

export const requestPasswordReset = functions.https.onCall(async (data: { email: string }) => {
  const { email } = data;

  if (!email || typeof email !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Email is required.');
  }

  const neutralResponse = { message: 'If the email exists, a reset link has been sent.' };

  try {
    // Look up user by email in Firebase Auth
    let userRecord: admin.auth.UserRecord;
    try {
      userRecord = await admin.auth().getUserByEmail(email);
    } catch {
      // User not found — return neutral response (no email leak)
      return neutralResponse;
    }

    const db = admin.firestore();
    const tokensRef = db.collection('password_reset_tokens');

    // Delete any existing unused tokens for this user
    const existing = await tokensRef
      .where('userId', '==', userRecord.uid)
      .where('used', '==', false)
      .get();

    const batch = db.batch();
    existing.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();

    // Generate new token
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS);

    await tokensRef.add({
      userId: userRecord.uid,
      tokenHash,
      expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
      used: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    const resetLink = `${APP_URL}/reset-password?token=${rawToken}`;
    await sendPasswordResetEmail(email, resetLink);
  } catch (err) {
    // Log internally but still return neutral response
    console.error('requestPasswordReset error:', err);
  }

  return neutralResponse;
});

export const validateResetToken = functions.https.onCall(async (data: { token: string }) => {
  const { token } = data;

  if (!token || typeof token !== 'string') {
    return { valid: false, reason: 'invalid' };
  }

  const tokenHash = hashToken(token);
  const db = admin.firestore();

  const snapshot = await db
    .collection('password_reset_tokens')
    .where('tokenHash', '==', tokenHash)
    .limit(1)
    .get();

  if (snapshot.empty) {
    return { valid: false, reason: 'invalid' };
  }

  const doc = snapshot.docs[0];
  const tokenData = doc.data();

  if (tokenData.used === true) {
    return { valid: false, reason: 'used' };
  }

  const expiresAt: admin.firestore.Timestamp = tokenData.expiresAt;
  if (expiresAt.toDate() < new Date()) {
    return { valid: false, reason: 'expired' };
  }

  return { valid: true };
});

export const resetPassword = functions.https.onCall(async (data: { token: string; newPassword: string }) => {
  const { token, newPassword } = data;

  if (!token || typeof token !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Token is required.');
  }

  const passwordError = validatePasswordStrength(newPassword);
  if (passwordError) {
    throw new functions.https.HttpsError('invalid-argument', passwordError);
  }

  const tokenHash = hashToken(token);
  const db = admin.firestore();

  const snapshot = await db
    .collection('password_reset_tokens')
    .where('tokenHash', '==', tokenHash)
    .limit(1)
    .get();

  if (snapshot.empty) {
    throw new functions.https.HttpsError('not-found', 'Invalid or expired reset link.');
  }

  const doc = snapshot.docs[0];
  const tokenData = doc.data();

  if (tokenData.used === true) {
    throw new functions.https.HttpsError('failed-precondition', 'This reset link has already been used.');
  }

  const expiresAt: admin.firestore.Timestamp = tokenData.expiresAt;
  if (expiresAt.toDate() < new Date()) {
    throw new functions.https.HttpsError('failed-precondition', 'This reset link has expired.');
  }

  // Update the password in Firebase Auth
  await admin.auth().updateUser(tokenData.userId, { password: newPassword });

  // Mark token as used
  await doc.ref.update({
    used: true,
    usedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true };
});
