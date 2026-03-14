/**
 * User Service
 * 
 * Business logic for managing user profiles.
 * Note: Authentication is handled by AuthService.
 */

import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, serverTimestamp, connectFirestoreEmulator } from 'firebase/firestore';
import { userRepository } from '../data/firestore';
import { RoleService } from './roleService';
import { firebaseConfig } from '../config/firebase.config';
import type {
  User,
  UserWithRoles,
  UserSession,
  CreateUserData,
  UpdateUserData,
  RoleName
} from '../types';

export class UserService {
  /**
   * Create a new user (Auth + Firestore profile) without affecting the current admin session.
   * Uses a secondary Firebase app to avoid signing out the current user.
   */
  static async createUser(data: CreateUserData): Promise<User> {
    const secondaryApp = initializeApp(firebaseConfig, `admin-create-${Date.now()}`);
    const secondaryAuth = getAuth(secondaryApp);
    const secondaryDb = getFirestore(secondaryApp);

    if (import.meta.env.VITE_USE_EMULATOR === 'true') {
      connectAuthEmulator(secondaryAuth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectFirestoreEmulator(secondaryDb, '127.0.0.1', 8080);
    }

    try {
      const credential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.password);
      const uid = credential.user.uid;
      const now = new Date();

      await setDoc(doc(collection(secondaryDb, 'users'), uid), {
        email: data.email,
        name: data.name,
        customerId: data.customerId,
        roleIds: data.roleIds,
        isActive: data.isActive ?? true,
        createdAt: serverTimestamp(),
      });

      return {
        id: uid,
        email: data.email,
        name: data.name,
        customerId: data.customerId,
        roleIds: data.roleIds,
        isActive: data.isActive ?? true,
        createdAt: now,
      };
    } finally {
      await deleteApp(secondaryApp);
    }
  }

  /**
   * Create user profile (called after Firebase Auth user creation)
   */
  static async createUserProfile(
    uid: string, 
    data: Omit<CreateUserData, 'password'>
  ): Promise<User> {
    // Validate that user has at least one role
    if (!data.roleIds || data.roleIds.length === 0) {
      throw new Error('User must have at least one role assigned');
    }

    return await userRepository.createUser(uid, data);
  }

  /**
   * Get user by ID
   */
  static async getUser(id: string): Promise<User | null> {
    return await userRepository.getUser(id);
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string): Promise<User | null> {
    return await userRepository.getUserByEmail(email);
  }

  /**
   * Get user with populated role details
   */
  static async getUserWithRoles(id: string): Promise<UserWithRoles | null> {
    const user = await userRepository.getUser(id);
    if (!user) return null;

    const roles = await RoleService.getRolesByIds(user.roleIds);
    
    return {
      ...user,
      roles: roles.map(role => ({
        id: role.id,
        name: role.name,
      })),
    };
  }

  /**
   * Get user session context (user + customer + roles + permissions)
   */
  static async getUserSession(userId: string): Promise<UserSession | null> {
    const user = await userRepository.getUser(userId);
    if (!user) return null;

    const [roleNames, permissions, customerName] = await Promise.all([
      RoleService.getRoleNames(user.roleIds),
      RoleService.getPermissions(user.roleIds),
      this.getCustomerName(user.customerId),
    ]);

    return {
      user,
      customerName,
      roleNames,
      permissions,
    };
  }

  /**
   * Get all users for a customer (tenant-filtered)
   */
  static async getUsersByCustomer(customerId: string): Promise<User[]> {
    return await userRepository.getUsersByCustomer(customerId);
  }

  /**
   * Get active users for a customer
   */
  static async getActiveUsersByCustomer(customerId: string): Promise<User[]> {
    return await userRepository.getActiveUsersByCustomer(customerId);
  }

  /**
   * Update user profile
   */
  static async updateUser(id: string, data: UpdateUserData): Promise<void> {
    await userRepository.updateUser(id, data);
  }

  /**
   * Update user roles (Manager/Admin only)
   */
  static async updateUserRoles(id: string, roleIds: string[]): Promise<void> {
    if (roleIds.length === 0) {
      throw new Error('User must have at least one role assigned');
    }
    await userRepository.updateUserRoles(id, roleIds);
  }

  /**
   * Deactivate user (soft delete)
   */
  static async deactivateUser(id: string): Promise<void> {
    await userRepository.deactivateUser(id);
  }

  /**
   * Delete user (hard delete)
   */
  static async deleteUser(id: string): Promise<void> {
    await userRepository.deleteUser(id);
  }

  /**
   * Update last login timestamp
   */
  static async updateLastLogin(id: string): Promise<void> {
    await userRepository.updateLastLogin(id);
  }

  /**
   * Helper: Get customer name (could move to CustomerService)
   */
  private static async getCustomerName(customerId: string): Promise<string> {
    // Import CustomerService dynamically to avoid circular dependency
    const { CustomerService } = await import('./customerService');
    return await CustomerService.getCustomerName(customerId);
  }
}
