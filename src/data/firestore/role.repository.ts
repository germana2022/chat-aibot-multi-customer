/**
 * Role Repository
 * 
 * Manages role data in Firestore.
 */

import { BaseRepository } from './base.repository';
import type { 
  Role, 
  RoleDocument, 
  CreateRoleData, 
  UpdateRoleData,
  RoleName 
} from '../../types/role.types';

class RoleRepository extends BaseRepository<RoleDocument> {
  constructor() {
    super('roles');
  }

  /**
   * Create a new role
   */
  async createRole(data: CreateRoleData): Promise<Role> {
    const roleData = {
      name: data.name,
      permissions: data.permissions,
      level: data.level,
      description: data.description,
    };

    return await this.create(roleData as any);
  }

  /**
   * Get role by ID
   */
  async getRole(id: string): Promise<Role | null> {
    return await this.getById(id);
  }

  /**
   * Get role by name
   */
  async getRoleByName(name: RoleName): Promise<Role | null> {
    const results = await this.queryDocuments([
      { field: 'name', operator: '==', value: name }
    ], { limitCount: 1 });

    return results.length > 0 ? results[0] : null;
  }

  /**
   * Get all roles
   */
  async getAllRoles(): Promise<Role[]> {
    return await this.getAll({ 
      orderByField: 'level', 
      orderDirection: 'asc' 
    });
  }

  /**
   * Get roles by IDs
   */
  async getRolesByIds(roleIds: string[]): Promise<Role[]> {
    if (roleIds.length === 0) return [];

    // Firestore 'in' operator supports up to 10 values
    // For larger arrays, we need to batch the requests
    const batchSize = 10;
    const batches: Role[][] = [];

    for (let i = 0; i < roleIds.length; i += batchSize) {
      const batch = roleIds.slice(i, i + batchSize);
      const results = await this.queryDocuments([
        { field: '__name__', operator: 'in', value: batch }
      ]);
      batches.push(results);
    }

    return batches.flat();
  }

  /**
   * Update role
   */
  async updateRole(id: string, data: UpdateRoleData): Promise<void> {
    await this.update(id, data);
  }

  /**
   * Delete role
   */
  async deleteRole(id: string): Promise<void> {
    await this.delete(id);
  }

  /**
   * Check if user has specific permission through their roles
   */
  async hasPermission(roleIds: string[], permission: string): Promise<boolean> {
    const roles = await this.getRolesByIds(roleIds);
    return roles.some(role => role.permissions.includes(permission as any));
  }
}

// Export singleton instance
export const roleRepository = new RoleRepository();
