/**
 * AuthService Unit Tests
 *
 * Tests business logic for authentication with mocked Firebase.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { AuthService } from './authService';

// Mock firebase/auth
vi.mock('firebase/auth', () => ({
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  onAuthStateChanged: vi.fn(),
}));

// Mock firebase config
vi.mock('../config/firebase.config', () => ({
  auth: { currentUser: null },
}));

// Mock UserService
vi.mock('./userService', () => ({
  UserService: {
    getUser: vi.fn(),
    getUserSession: vi.fn(),
    updateLastLogin: vi.fn(),
    createUserProfile: vi.fn(),
  },
}));

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../config/firebase.config';
import { UserService } from './userService';

const mockSignIn = vi.mocked(signInWithEmailAndPassword);
const mockCreateUser = vi.mocked(createUserWithEmailAndPassword);
const mockSignOut = vi.mocked(signOut);
const mockGetUser = vi.mocked(UserService.getUser);
const mockGetUserSession = vi.mocked(UserService.getUserSession);
const mockUpdateLastLogin = vi.mocked(UserService.updateLastLogin);
const mockCreateUserProfile = vi.mocked(UserService.createUserProfile);
const mockAuth = auth as any;

const testUser = {
  id: 'user-123',
  email: 'admin@company.com',
  name: 'Admin User',
  customerId: 'customer-1',
  roleIds: ['role-admin'],
  isActive: true,
  createdAt: new Date(),
};

const testUserSession = {
  user: testUser,
  customerName: 'Company 1',
  roleNames: ['ADMIN'] as any[],
  permissions: ['users:read', 'users:write'],
};

describe('AuthService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset auth mock
    mockAuth.currentUser = null;
    // Reset cached session via logout side-effect
    (AuthService as any).currentUserSession = null;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ─── login() ─────────────────────────────────────────────────────────────

  describe('login()', () => {
    it('success: active user returns success response and stores session', async () => {
      mockSignIn.mockResolvedValueOnce({ user: { uid: 'user-123' } } as any);
      mockGetUser.mockResolvedValueOnce(testUser);
      mockGetUserSession.mockResolvedValueOnce(testUserSession);
      mockUpdateLastLogin.mockResolvedValueOnce(undefined);

      const result = await AuthService.login({ email: 'admin@company.com', password: 'admin123' });

      expect(result.success).toBe(true);
      expect(result.user).toEqual(testUser);
      expect(result.userSession).toEqual(testUserSession);
      expect(result.error).toBeUndefined();
      expect(AuthService.getCurrentUserSession()).toEqual(testUserSession);
    });

    it('inactive user: calls logout and returns error', async () => {
      const inactiveUser = { ...testUser, isActive: false };
      mockSignIn.mockResolvedValueOnce({ user: { uid: 'user-123' } } as any);
      mockGetUser.mockResolvedValueOnce(inactiveUser);
      mockSignOut.mockResolvedValueOnce(undefined);

      const result = await AuthService.login({ email: 'admin@company.com', password: 'admin123' });

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/inactive/i);
      expect(mockSignOut).toHaveBeenCalled();
    });

    it('profile not found: returns error', async () => {
      mockSignIn.mockResolvedValueOnce({ user: { uid: 'user-123' } } as any);
      mockGetUser.mockResolvedValueOnce(null);

      const result = await AuthService.login({ email: 'admin@company.com', password: 'admin123' });

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/profile not found/i);
    });

    it('auth/user-not-found: returns invalid credentials error', async () => {
      mockSignIn.mockRejectedValueOnce({ code: 'auth/user-not-found' });

      const result = await AuthService.login({ email: 'nobody@company.com', password: 'pass' });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email or password.');
    });

    it('auth/wrong-password: returns invalid credentials error', async () => {
      mockSignIn.mockRejectedValueOnce({ code: 'auth/wrong-password' });

      const result = await AuthService.login({ email: 'admin@company.com', password: 'wrong' });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email or password.');
    });

    it('auth/too-many-requests: returns rate-limit error', async () => {
      mockSignIn.mockRejectedValueOnce({ code: 'auth/too-many-requests' });

      const result = await AuthService.login({ email: 'admin@company.com', password: 'pass' });

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/too many/i);
    });
  });

  // ─── logout() ────────────────────────────────────────────────────────────

  describe('logout()', () => {
    it('calls signOut and clears currentUserSession', async () => {
      mockSignOut.mockResolvedValueOnce(undefined);
      (AuthService as any).currentUserSession = testUserSession;

      await AuthService.logout();

      expect(mockSignOut).toHaveBeenCalledWith(auth);
      expect(AuthService.getCurrentUserSession()).toBeNull();
    });

    it('re-throws if signOut throws', async () => {
      mockSignOut.mockRejectedValueOnce(new Error('network error'));

      await expect(AuthService.logout()).rejects.toThrow('network error');
    });
  });

  // ─── register() ──────────────────────────────────────────────────────────

  describe('register()', () => {
    const registerData = {
      email: 'new@company.com',
      password: 'password123',
      name: 'New User',
      customerId: 'customer-1',
      roleIds: ['role-viewer'],
      isActive: true,
    };

    it('success: returns user on successful registration', async () => {
      mockCreateUser.mockResolvedValueOnce({ user: { uid: 'new-uid' } } as any);
      mockCreateUserProfile.mockResolvedValueOnce({ ...testUser, id: 'new-uid', email: 'new@company.com' });

      const result = await AuthService.register(registerData);

      expect(result.success).toBe(true);
      expect(result.user).toBeDefined();
      expect(result.error).toBeUndefined();
    });

    it('auth/email-already-in-use: returns appropriate error', async () => {
      mockCreateUser.mockRejectedValueOnce({ code: 'auth/email-already-in-use' });

      const result = await AuthService.register(registerData);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Email already in use.');
    });

    it('auth/weak-password: returns appropriate error', async () => {
      mockCreateUser.mockRejectedValueOnce({ code: 'auth/weak-password' });

      const result = await AuthService.register(registerData);

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/too weak/i);
    });
  });

  // ─── isAuthenticated() ───────────────────────────────────────────────────

  describe('isAuthenticated()', () => {
    it('returns false when auth.currentUser is null', () => {
      mockAuth.currentUser = null;
      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('returns true when auth.currentUser is set', () => {
      mockAuth.currentUser = { uid: 'user-123' };
      expect(AuthService.isAuthenticated()).toBe(true);
    });
  });

  // ─── getCurrentUser() ────────────────────────────────────────────────────

  describe('getCurrentUser()', () => {
    it('returns null when no Firebase user', async () => {
      mockAuth.currentUser = null;
      const result = await AuthService.getCurrentUser();
      expect(result).toBeNull();
    });

    it('returns Firestore user when Firebase user exists', async () => {
      mockAuth.currentUser = { uid: 'user-123' };
      mockGetUser.mockResolvedValueOnce(testUser);

      const result = await AuthService.getCurrentUser();

      expect(result).toEqual(testUser);
      expect(mockGetUser).toHaveBeenCalledWith('user-123');
    });
  });

  // ─── refreshSession() ────────────────────────────────────────────────────

  describe('refreshSession()', () => {
    it('returns null and clears session when no Firebase user', async () => {
      mockAuth.currentUser = null;
      (AuthService as any).currentUserSession = testUserSession;

      const result = await AuthService.refreshSession();

      expect(result).toBeNull();
      expect(AuthService.getCurrentUserSession()).toBeNull();
    });

    it('returns reloaded session when authenticated', async () => {
      mockAuth.currentUser = { uid: 'user-123' };
      mockGetUserSession.mockResolvedValueOnce(testUserSession);

      const result = await AuthService.refreshSession();

      expect(result).toEqual(testUserSession);
      expect(AuthService.getCurrentUserSession()).toEqual(testUserSession);
      expect(mockGetUserSession).toHaveBeenCalledWith('user-123');
    });
  });
});
