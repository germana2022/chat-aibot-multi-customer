/**
 * Role Service
 * 
 * Business logic for managing roles and permissions.
 */

import { roleRepository } from '../data/firestore';
import type { Role, RoleName, Permission, CreateRoleData, UpdateRoleData } from '../types';

export class RoleService {
  /**
   * Create a new role (Admin only)
   */
  static async createRole(data: CreateRoleData): Promise<Role> {
    return await roleRepository.createRole(data);
  }

  /**
   * Get role by ID
   */
  static async getRole(id: string): Promise<Role | null> {
    return await roleRepository.getRole(id);
  }

  /**
   * Get role by name
   */
  static async getRoleByName(name: RoleName): Promise<Role | null> {
    return await roleRepository.getRoleByName(name);
  }

  /**
   * Get all roles
   */
  static async getAllRoles(): Promise<Role[]> {
    return await roleRepository.getAllRoles();
  }

  /**
   * Get roles by IDs (for user role lookup)
   */
  static async getRolesByIds(roleIds: string[]): Promise<Role[]> {
    if (roleIds.length === 0) return [];
    return await roleRepository.getRolesByIds(roleIds);
  }

  /**
   * Get role names from role IDs
   */
  static async getRoleNames(roleIds: string[]): Promise<RoleName[]> {
    const roles = await this.getRolesByIds(roleIds);
    return roles.map(role => role.name);
  }

  /**
   * Get all permissions for a set of roles
   */
  static async getPermissions(roleIds: string[]): Promise<Permission[]> {
    const roles = await this.getRolesByIds(roleIds);
    const permissions = new Set<Permission>();
    
    roles.forEach(role => {
      role.permissions.forEach(permission => permissions.add(permission));
    });
    
    return Array.from(permissions);
  }

  /**
   * Check if user has specific permission
   */
  static async hasPermission(roleIds: string[], permission: Permission): Promise<boolean> {
    return await roleRepository.hasPermission(roleIds, permission);
  }

  /**
   * Check if user has any of the specified permissions
   */
  static async hasAnyPermission(roleIds: string[], permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (await this.hasPermission(roleIds, permission)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if user has all specified permissions
   */
  static async hasAllPermissions(roleIds: string[], permissions: Permission[]): Promise<boolean> {
    for (const permission of permissions) {
      if (!(await this.hasPermission(roleIds, permission))) {
        return false;
      }
    }
    return true;
  }

  /**
   * Check if user is admin (has Admin role)
   */
  static async isAdmin(roleIds: string[]): Promise<boolean> {
    return await this.hasPermission(roleIds, 'manage_customers');
  }

  /**
   * Update role (Admin only)
   */
  static async updateRole(id: string, data: UpdateRoleData): Promise<void> {
    await roleRepository.updateRole(id, data);
  }

  /**
   * Delete role (Admin only)
   */
  static async deleteRole(id: string): Promise<void> {
    await roleRepository.deleteRole(id);
  }
}
