import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from './authService';

describe('AuthService', () => {
  beforeEach(() => {
    // Clear session storage before each test
    sessionStorage.clear();
  });

  describe('login', () => {
    it('should successfully login with valid credentials', async () => {
      const email = 'admin@company.com';
      const password = 'admin123';

      const response = await AuthService.login(email, password);

      expect(response.success).toBe(true);
      expect(response.user).toBeDefined();
      expect(response.user?.email).toBe(email);
      expect(response.user?.name).toBe('Admin User');
      expect(response.error).toBeUndefined();
    });

    it('should fail login with invalid email', async () => {
      const response = await AuthService.login('invalid@company.com', 'admin123');

      expect(response.success).toBe(false);
      expect(response.user).toBeUndefined();
      expect(response.error).toBe('Invalid email or password. Please try again.');
    });

    it('should fail login with invalid password', async () => {
      const response = await AuthService.login('admin@company.com', 'wrongpassword');

      expect(response.success).toBe(false);
      expect(response.user).toBeUndefined();
      expect(response.error).toBe('Invalid email or password. Please try again.');
    });

    it('should store user in sessionStorage on successful login', async () => {
      await AuthService.login('john.doe@company.com', 'john123');

      const storedUser = sessionStorage.getItem('currentUser');
      expect(storedUser).toBeDefined();
      
      const user = JSON.parse(storedUser!);
      expect(user.email).toBe('john.doe@company.com');
      expect(user.name).toBe('John Doe');
    });

    it('should simulate API delay', async () => {
      const startTime = Date.now();
      await AuthService.login('admin@company.com', 'admin123');
      const endTime = Date.now();

      expect(endTime - startTime).toBeGreaterThanOrEqual(400); // ~500ms delay
    });
  });

  describe('logout', () => {
    it('should remove user from sessionStorage', async () => {
      // First login
      await AuthService.login('admin@company.com', 'admin123');
      expect(sessionStorage.getItem('currentUser')).toBeDefined();

      // Then logout
      AuthService.logout();
      expect(sessionStorage.getItem('currentUser')).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('should return null when no user is logged in', () => {
      const user = AuthService.getCurrentUser();
      expect(user).toBeNull();
    });

    it('should return user when logged in', async () => {
      await AuthService.login('jane.smith@company.com', 'jane123');

      const user = AuthService.getCurrentUser();
      expect(user).toBeDefined();
      expect(user?.email).toBe('jane.smith@company.com');
      expect(user?.name).toBe('Jane Smith');
    });

    it('should return null if sessionStorage data is corrupted', () => {
      sessionStorage.setItem('currentUser', 'invalid json');
      
      const user = AuthService.getCurrentUser();
      expect(user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no user is logged in', () => {
      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('should return true when user is logged in', async () => {
      await AuthService.login('admin@company.com', 'admin123');
      expect(AuthService.isAuthenticated()).toBe(true);
    });

    it('should return false after logout', async () => {
      await AuthService.login('admin@company.com', 'admin123');
      expect(AuthService.isAuthenticated()).toBe(true);

      AuthService.logout();
      expect(AuthService.isAuthenticated()).toBe(false);
    });
  });
});
