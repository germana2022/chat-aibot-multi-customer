/**
 * Role Type Definitions
 * 
 * Roles define user permissions and access levels within the system.
 * Users can have multiple roles assigned.
 */

/**
 * Available role names in the system
 */
export type RoleName = 'Admin' | 'Manager' | 'Supervisor' | 'Common User';

/**
 * Permission types that can be granted to roles
 */
export type Permission =
  | 'read'
  | 'write'
  | 'delete'
  | 'manage_users'
  | 'manage_customers'
  | 'manage_conversations'
  | 'view_analytics'
  | 'configure_system';

/**
 * Role entity stored in Firestore
 */
export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
  level: number; // Hierarchy: 1=Admin (highest), 2=Manager, 3=Supervisor, 4=Common User
  description?: string;
}

/**
 * Firestore document version (same as Role for now)
 */
export interface RoleDocument extends Role {}

/**
 * Data required to create a new role
 */
export interface CreateRoleData {
  name: string;
  permissions: Permission[];
  level: number;
  description?: string;
}

/**
 * Data for updating a role
 */
export interface UpdateRoleData {
  name?: string;
  permissions?: Permission[];
  level?: number;
  description?: string;
}

/**
 * Default role configurations
 */
export const DEFAULT_ROLES: Omit<Role, 'id'>[] = [
  {
    name: 'Admin',
    level: 1,
    permissions: ['read', 'write', 'delete', 'manage_users', 'manage_customers', 'manage_conversations', 'view_analytics'],
    description: 'Full system access and management capabilities',
  },
  {
    name: 'Manager',
    level: 2,
    permissions: ['read', 'write', 'delete', 'manage_users', 'manage_conversations', 'view_analytics'],
    description: 'Manage users and conversations within their customer',
  },
  {
    name: 'Supervisor',
    level: 3,
    permissions: ['read', 'write', 'manage_conversations', 'view_analytics'],
    description: 'Supervise conversations and view analytics',
  },
  {
    name: 'Common User',
    level: 4,
    permissions: ['read', 'write'],
    description: 'Basic read and write access to own conversations',
  },
];
