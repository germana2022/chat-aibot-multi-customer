import * as admin from 'firebase-admin';

admin.initializeApp();

export { requestPasswordReset, validateResetToken, resetPassword } from './passwordReset';
