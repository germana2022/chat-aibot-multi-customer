import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '../config/firebase.config';

function getFunctionsInstance() {
  return getFunctions(app);
}

export class PasswordResetService {
  static async requestPasswordReset(email: string): Promise<void> {
    const fn = httpsCallable(getFunctionsInstance(), 'requestPasswordReset');
    await fn({ email });
  }

  static async validateResetToken(token: string): Promise<{ valid: boolean; reason?: string }> {
    const fn = httpsCallable<{ token: string }, { valid: boolean; reason?: string }>(
      getFunctionsInstance(),
      'validateResetToken'
    );
    const result = await fn({ token });
    return result.data;
  }

  static async resetPassword(token: string, newPassword: string): Promise<void> {
    const fn = httpsCallable(getFunctionsInstance(), 'resetPassword');
    await fn({ token, newPassword });
  }
}
