import { describe, it, expect } from 'vitest';
import { validateCredentials } from './users';

describe('User Data Validation', () => {
  it('should validate correct credentials', () => {
    const user = validateCredentials('admin@company.com', 'admin123');
    expect(user).toBeTruthy();
    expect(user?.name).toBe('Admin User');
  });

  it('should reject invalid credentials', () => {
    const user = validateCredentials('fake@company.com', 'wrong');
    expect(user).toBeNull();
  });

  it('should reject wrong password', () => {
    const user = validateCredentials('admin@company.com', 'wrongpassword');
    expect(user).toBeNull();
  });
});
