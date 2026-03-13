/**
 * User Type Definitions
 * 
 * Users are authenticated individuals who belong to exactly one customer
 * and can have multiple roles assigned.
 */

import type { Timestamp } from 'firebase/firestore';
import type { RoleName } from './role.types';

/**
 * User entity in the application
 */
export interface User {
  id: string; // Firebase Auth UID
  email: string;
  name: string;
  customerId: string; // SINGLE customer assignment
  roleIds: string[]; // MULTIPLE role assignments
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}

/**
 * Firestore document version (with Timestamp instead of Date)
 */
export interface UserDocument {
  id: string;
  email: string;
  name: string;
  customerId: string;
  roleIds: string[];
  isActive: boolean;
  createdAt: Timestamp;
  lastLoginAt?: Timestamp;
}

/**
 * User with populated role details (for display purposes)
 */
export interface UserWithRoles extends Omit<User, 'roleIds'> {
  roles: Array<{
    id: string;
    name: RoleName;
  }>;
}

/**
 * Data required to create a new user
 */
export interface CreateUserData {
  email: string;
  password: string;
  name: string;
  customerId: string; // Required: must belong to a customer
  roleIds: string[]; // Required: must have at least one role
  isActive?: boolean;
}

/**
 * Data for updating a user
 */
export interface UpdateUserData {
  email?: string;
  name?: string;
  roleIds?: string[];
  isActive?: boolean;
  lastLoginAt?: Date;
}

/**
 * User session/context information
 */
export interface UserSession {
  user: User;
  customerName: string;
  roleNames: RoleName[];
  permissions: string[];
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Login response
 */
export interface LoginResponse {
  user: User;
  token?: string;
}
