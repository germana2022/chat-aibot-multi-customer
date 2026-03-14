import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PasswordResetService } from './passwordResetService';

const mockCallable = vi.fn();

vi.mock('firebase/functions', () => ({
  getFunctions: vi.fn(),
  httpsCallable: vi.fn(() => mockCallable),
}));

vi.mock('../config/firebase.config', () => ({
  app: {},
}));

describe('PasswordResetService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('requestPasswordReset', () => {
    it('calls requestPasswordReset callable with email', async () => {
      mockCallable.mockResolvedValue({ data: { message: 'If the email exists, a reset link has been sent.' } });

      await PasswordResetService.requestPasswordReset('user@example.com');

      expect(mockCallable).toHaveBeenCalledWith({ email: 'user@example.com' });
    });
  });

  describe('validateResetToken', () => {
    it('returns { valid: true } for valid token', async () => {
      mockCallable.mockResolvedValue({ data: { valid: true } });

      const result = await PasswordResetService.validateResetToken('validtoken');

      expect(mockCallable).toHaveBeenCalledWith({ token: 'validtoken' });
      expect(result).toEqual({ valid: true });
    });

    it('returns { valid: false, reason } for invalid token', async () => {
      mockCallable.mockResolvedValue({ data: { valid: false, reason: 'expired' } });

      const result = await PasswordResetService.validateResetToken('expiredtoken');

      expect(result).toEqual({ valid: false, reason: 'expired' });
    });
  });

  describe('resetPassword', () => {
    it('calls resetPassword callable with token and newPassword', async () => {
      mockCallable.mockResolvedValue({ data: { success: true } });

      await PasswordResetService.resetPassword('sometoken', 'NewPass1!');

      expect(mockCallable).toHaveBeenCalledWith({ token: 'sometoken', newPassword: 'NewPass1!' });
    });
  });
});
