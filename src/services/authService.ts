/**
 * Authentication Service (Firebase Version)
 * 
 * Handles authentication using Firebase Auth + Firestore user profiles.
 * Multi-tenant support with customer and role management.
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '../config/firebase.config';
import { UserService } from './userService';
import type { User, UserSession, LoginCredentials, CreateUserData } from '../types';

export interface AuthResponse {
  success: boolean;
  user?: User;
  userSession?: UserSession;
  error?: string;
}

/**
 * Authentication Service
 */
export class AuthService {
  private static currentUserSession: UserSession | null = null;

  /**
   * Login with email and password
   */
  static async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );

      // Get user profile from Firestore
      const user = await UserService.getUser(userCredential.user.uid);
      
      if (!user) {
        throw new Error('User profile not found. Please contact administrator.');
      }

      // Check if user is active
      if (!user.isActive) {
        await this.logout();
        throw new Error('User account is inactive. Please contact administrator.');
      }

      // Get user session context
      const userSession = await UserService.getUserSession(user.id);
      
      if (!userSession) {
        throw new Error('Failed to load user session');
      }

      // Update last login timestamp
      await UserService.updateLastLogin(user.id);

      // Store session
      this.currentUserSession = userSession;

      return {
        success: true,
        user,
        userSession,
      };
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed. Please try again.';
      
      // Firebase Auth error codes
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        errorMessage = 'Invalid email or password.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later.';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Register a new user (Admin only)
   */
  static async register(data: CreateUserData): Promise<AuthResponse> {
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );

      // Create user profile in Firestore
      const user = await UserService.createUserProfile(userCredential.user.uid, {
        email: data.email,
        name: data.name,
        customerId: data.customerId,
        roleIds: data.roleIds,
        isActive: data.isActive ?? true,
      });

      return {
        success: true,
        user,
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      
      let errorMessage = 'Registration failed. Please try again.';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already in use.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use a stronger password.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Logout current user
   */
  static async logout(): Promise<void> {
    try {
      await signOut(auth);
      this.currentUserSession = null;
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  /**
   * Get current Firebase auth user
   */
  static getCurrentFirebaseUser(): FirebaseUser | null {
    return auth.currentUser;
  }

  /**
   * Get current user session (cached)
   */
  static getCurrentUserSession(): UserSession | null {
    return this.currentUserSession;
  }

  /**
   * Get current user profile
   */
  static async getCurrentUser(): Promise<User | null> {
    const firebaseUser = this.getCurrentFirebaseUser();
    if (!firebaseUser) return null;

    return await UserService.getUser(firebaseUser.uid);
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return this.getCurrentFirebaseUser() !== null;
  }

  /**
   * Listen to auth state changes
   */
  static onAuthStateChange(callback: (user: FirebaseUser | null) => void): () => void {
    return onAuthStateChanged(auth, callback);
  }

  /**
   * Refresh user session (reload from Firestore)
   */
  static async refreshSession(): Promise<UserSession | null> {
    const firebaseUser = this.getCurrentFirebaseUser();
    if (!firebaseUser) {
      this.currentUserSession = null;
      return null;
    }

    const userSession = await UserService.getUserSession(firebaseUser.uid);
    this.currentUserSession = userSession;
    return userSession;
  }
}
