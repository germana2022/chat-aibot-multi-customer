import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as crypto from 'crypto';

// ── Mocks ──────────────────────────────────────────────────────────────────

const mockGetUserByEmail = vi.fn();
const mockUpdateUser = vi.fn();
const mockBatchDelete = vi.fn();
const mockBatchCommit = vi.fn();
const mockBatch = vi.fn(() => ({ delete: mockBatchDelete, commit: mockBatchCommit }));
const mockDocUpdate = vi.fn();
const mockDocRef = { update: mockDocUpdate };

// Factory for Firestore query snapshots
function makeSnapshot(docs: any[]) {
  return { empty: docs.length === 0, docs };
}

// Reusable Firestore mock chain
const mockWhere = vi.fn();
const mockLimit = vi.fn();
const mockGet = vi.fn();
const mockAdd = vi.fn();

mockWhere.mockReturnValue({ where: mockWhere, limit: mockLimit, get: mockGet });
mockLimit.mockReturnValue({ get: mockGet });

const mockCollection = vi.fn(() => ({
  where: mockWhere,
  add: mockAdd,
}));

vi.mock('firebase-admin', () => ({
  default: {
    initializeApp: vi.fn(),
    auth: vi.fn(() => ({ getUserByEmail: mockGetUserByEmail, updateUser: mockUpdateUser })),
    firestore: vi.fn(() => ({
      collection: mockCollection,
      batch: mockBatch,
    })),
  },
  auth: vi.fn(() => ({ getUserByEmail: mockGetUserByEmail, updateUser: mockUpdateUser })),
  firestore: Object.assign(
    vi.fn(() => ({ collection: mockCollection, batch: mockBatch })),
    {
      Timestamp: {
        fromDate: (d: Date) => ({ toDate: () => d }),
      },
      FieldValue: {
        serverTimestamp: () => 'SERVER_TIMESTAMP',
      },
    }
  ),
  initializeApp: vi.fn(),
}));

vi.mock('firebase-functions', () => ({
  https: {
    onCall: (fn: Function) => fn,
    HttpsError: class HttpsError extends Error {
      constructor(public code: string, message: string) {
        super(message);
      }
    },
  },
}));

vi.mock('./emailService', () => ({
  sendPasswordResetEmail: vi.fn(),
}));

import { requestPasswordReset, validateResetToken, resetPassword } from './passwordReset';
import { sendPasswordResetEmail } from './emailService';

const mockSendEmail = vi.mocked(sendPasswordResetEmail);

// ── Helpers ────────────────────────────────────────────────────────────────

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function futureTimestamp(ms = 30 * 60 * 1000) {
  const d = new Date(Date.now() + ms);
  return { toDate: () => d };
}

function pastTimestamp() {
  const d = new Date(Date.now() - 1000);
  return { toDate: () => d };
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe('passwordReset functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWhere.mockReturnValue({ where: mockWhere, limit: mockLimit, get: mockGet });
    mockLimit.mockReturnValue({ get: mockGet });
    mockCollection.mockReturnValue({ where: mockWhere, add: mockAdd });
    mockBatch.mockReturnValue({ delete: mockBatchDelete, commit: mockBatchCommit });
    mockBatchCommit.mockResolvedValue(undefined);
    mockAdd.mockResolvedValue({});
    mockSendEmail.mockResolvedValue(undefined);
  });

  // ── token helpers ────────────────────────────────────────────────────────

  describe('token generation', () => {
    it('raw token is 64-char hex string', () => {
      const raw = crypto.randomBytes(32).toString('hex');
      expect(raw).toHaveLength(64);
      expect(raw).toMatch(/^[0-9a-f]+$/);
    });

    it('token hash differs from raw token', () => {
      const raw = crypto.randomBytes(32).toString('hex');
      const hash = sha256(raw);
      expect(hash).not.toBe(raw);
      expect(hash).toHaveLength(64);
    });
  });

  // ── requestPasswordReset ─────────────────────────────────────────────────

  describe('requestPasswordReset', () => {
    it('returns neutral message for non-existent email', async () => {
      mockGetUserByEmail.mockRejectedValue(new Error('User not found'));

      const result = await (requestPasswordReset as Function)({ email: 'nobody@example.com' });

      expect(result.message).toMatch(/if the email exists/i);
      expect(mockSendEmail).not.toHaveBeenCalled();
    });

    it('creates token doc and sends email for existing user', async () => {
      mockGetUserByEmail.mockResolvedValue({ uid: 'user-123', email: 'user@example.com' });
      mockGet.mockResolvedValue(makeSnapshot([])); // no existing tokens

      const result = await (requestPasswordReset as Function)({ email: 'user@example.com' });

      expect(result.message).toMatch(/if the email exists/i);
      expect(mockAdd).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-123', used: false })
      );
      expect(mockSendEmail).toHaveBeenCalledWith(
        'user@example.com',
        expect.stringContaining('/reset-password?token=')
      );
    });

    it('deletes existing unused tokens before creating new one', async () => {
      mockGetUserByEmail.mockResolvedValue({ uid: 'user-123' });
      const existingDoc = { ref: mockDocRef };
      mockGet.mockResolvedValue(makeSnapshot([existingDoc]));

      await (requestPasswordReset as Function)({ email: 'user@example.com' });

      expect(mockBatchDelete).toHaveBeenCalledWith(mockDocRef);
      expect(mockBatchCommit).toHaveBeenCalled();
    });

    it('returns neutral message even on internal error', async () => {
      mockGetUserByEmail.mockResolvedValue({ uid: 'user-123' });
      mockGet.mockRejectedValue(new Error('Firestore error'));

      const result = await (requestPasswordReset as Function)({ email: 'user@example.com' });

      expect(result.message).toMatch(/if the email exists/i);
    });
  });

  // ── validateResetToken ───────────────────────────────────────────────────

  describe('validateResetToken', () => {
    it('returns invalid for wrong token', async () => {
      mockGet.mockResolvedValue(makeSnapshot([]));

      const result = await (validateResetToken as Function)({ token: 'wrongtoken' });

      expect(result).toEqual({ valid: false, reason: 'invalid' });
    });

    it('returns expired for past expiry', async () => {
      const doc = { data: () => ({ used: false, expiresAt: pastTimestamp() }) };
      mockGet.mockResolvedValue(makeSnapshot([doc]));

      const result = await (validateResetToken as Function)({ token: 'sometoken' });

      expect(result).toEqual({ valid: false, reason: 'expired' });
    });

    it('returns used for already-used token', async () => {
      const doc = { data: () => ({ used: true, expiresAt: futureTimestamp() }) };
      mockGet.mockResolvedValue(makeSnapshot([doc]));

      const result = await (validateResetToken as Function)({ token: 'sometoken' });

      expect(result).toEqual({ valid: false, reason: 'used' });
    });

    it('returns valid for fresh token', async () => {
      const doc = { data: () => ({ used: false, expiresAt: futureTimestamp() }) };
      mockGet.mockResolvedValue(makeSnapshot([doc]));

      const result = await (validateResetToken as Function)({ token: 'sometoken' });

      expect(result).toEqual({ valid: true });
    });
  });

  // ── resetPassword ────────────────────────────────────────────────────────

  describe('resetPassword', () => {
    const validPassword = 'SecurePass1!';

    it('calls updateUser with new password and marks token used', async () => {
      const doc = {
        data: () => ({ userId: 'user-123', used: false, expiresAt: futureTimestamp() }),
        ref: mockDocRef,
      };
      mockGet.mockResolvedValue(makeSnapshot([doc]));
      mockUpdateUser.mockResolvedValue({});
      mockDocUpdate.mockResolvedValue({});

      const result = await (resetPassword as Function)({ token: 'validtoken', newPassword: validPassword });

      expect(mockUpdateUser).toHaveBeenCalledWith('user-123', { password: validPassword });
      expect(mockDocUpdate).toHaveBeenCalledWith(expect.objectContaining({ used: true }));
      expect(result).toEqual({ success: true });
    });

    it('rejects reuse of already-used token', async () => {
      const doc = {
        data: () => ({ userId: 'user-123', used: true, expiresAt: futureTimestamp() }),
        ref: mockDocRef,
      };
      mockGet.mockResolvedValue(makeSnapshot([doc]));

      await expect((resetPassword as Function)({ token: 'usedtoken', newPassword: validPassword }))
        .rejects.toThrow(/already been used/i);
    });

    it('rejects expired token', async () => {
      const doc = {
        data: () => ({ userId: 'user-123', used: false, expiresAt: pastTimestamp() }),
        ref: mockDocRef,
      };
      mockGet.mockResolvedValue(makeSnapshot([doc]));

      await expect((resetPassword as Function)({ token: 'expiredtoken', newPassword: validPassword }))
        .rejects.toThrow(/expired/i);
    });

    it('rejects invalid token', async () => {
      mockGet.mockResolvedValue(makeSnapshot([]));

      await expect((resetPassword as Function)({ token: 'badtoken', newPassword: validPassword }))
        .rejects.toThrow(/invalid or expired/i);
    });

    it('rejects weak password (too short)', async () => {
      await expect((resetPassword as Function)({ token: 'tok', newPassword: 'short' }))
        .rejects.toThrow(/at least 8 characters/i);
    });
  });
});
