/**
 * User Repository
 * 
 * Manages user profile data in Firestore.
 * Note: Authentication is handled by Firebase Auth, this manages user profile data.
 */

import { serverTimestamp } from 'firebase/firestore';
import { BaseRepository } from './base.repository';
import { convertTimestamps } from './utils';
import type { 
  User, 
  UserDocument, 
  CreateUserData, 
  UpdateUserData 
} from '../../types/user.types';

class UserRepository extends BaseRepository<UserDocument> {
  constructor() {
    super('users');
  }

  /**
   * Create a new user profile
   * Note: Firebase Auth user should be created separately
   */
  async createUser(id: string, data: Omit<CreateUserData, 'password'>): Promise<User> {
    const userData = {
      id,
      email: data.email,
      name: data.name,
      customerId: data.customerId,
      roleIds: data.roleIds,
      isActive: data.isActive ?? true,
      createdAt: serverTimestamp(),
    };

    const doc = await this.set(id, userData as any);
    return this.convertToUser(doc);
  }

  /**
   * Get user by ID
   */
  async getUser(id: string): Promise<User | null> {
    const doc = await this.getById(id);
    return doc ? this.convertToUser(doc) : null;
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    const results = await this.queryDocuments([
      { field: 'email', operator: '==', value: email }
    ], { limitCount: 1 });

    return results.length > 0 ? this.convertToUser(results[0]) : null;
  }

  /**
   * Get all users for a customer (tenant filtering)
   */
  async getUsersByCustomer(customerId: string): Promise<User[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId }
    ], { orderByField: 'name', orderDirection: 'asc' });

    return docs.map(doc => this.convertToUser(doc));
  }

  /**
   * Get active users for a customer
   */
  async getActiveUsersByCustomer(customerId: string): Promise<User[]> {
    const docs = await this.queryDocuments([
      { field: 'customerId', operator: '==', value: customerId },
      { field: 'isActive', operator: '==', value: true }
    ], { orderByField: 'name', orderDirection: 'asc' });

    return docs.map(doc => this.convertToUser(doc));
  }

  /**
   * Update user profile
   */
  async updateUser(id: string, data: UpdateUserData): Promise<void> {
    const updateData: any = { ...data };
    
    // Update lastLoginAt if provided
    if (data.lastLoginAt) {
      updateData.lastLoginAt = serverTimestamp();
    }

    await this.update(id, updateData);
  }

  /**
   * Update user roles
   */
  async updateUserRoles(id: string, roleIds: string[]): Promise<void> {
    await this.update(id, { roleIds });
  }

  /**
   * Deactivate user (soft delete)
   */
  async deactivateUser(id: string): Promise<void> {
    await this.update(id, { isActive: false });
  }

  /**
   * Delete user (hard delete)
   */
  async deleteUser(id: string): Promise<void> {
    await this.delete(id);
  }

  /**
   * Update last login timestamp
   */
  async updateLastLogin(id: string): Promise<void> {
    await this.update(id, { 
      lastLoginAt: serverTimestamp() as any 
    });
  }

  /**
   * Convert Firestore document to User entity
   */
  private convertToUser(doc: UserDocument): User {
    return convertTimestamps<UserDocument, User>(doc, ['createdAt', 'lastLoginAt']);
  }
}

// Export singleton instance
export const userRepository = new UserRepository();
