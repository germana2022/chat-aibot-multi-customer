/**
 * RoleService Unit Tests
 *
 * Tests business logic for role management with mocked Firebase repositories.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { RoleService } from './roleService';

// Mock the firestore repository index
vi.mock('../data/firestore', () => ({
  roleRepository: {
    createRole: vi.fn(),
    getRole: vi.fn(),
    getRoleByName: vi.fn(),
    getAllRoles: vi.fn(),
    getRolesByIds: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    hasPermission: vi.fn(),
  },
}));

import { roleRepository } from '../data/firestore';

const mockCreate = vi.mocked(roleRepository.createRole);
const mockGet = vi.mocked(roleRepository.getRole);
const mockGetByName = vi.mocked(roleRepository.getRoleByName);
const mockGetAll = vi.mocked(roleRepository.getAllRoles);
const mockGetByIds = vi.mocked(roleRepository.getRolesByIds);
const mockUpdate = vi.mocked(roleRepository.updateRole);
const mockDelete = vi.mocked(roleRepository.deleteRole);
const mockHasPermission = vi.mocked(roleRepository.hasPermission);

const testRole = {
  id: 'role-1',
  name: 'Admin',
  level: 1,
  permissions: ['read', 'write', 'manage_users'] as any[],
  description: 'Full system access',
};

const testRole2 = {
  id: 'role-2',
  name: 'Manager',
  level: 2,
  permissions: ['read', 'write'] as any[],
  description: 'Manager role',
};

describe('RoleService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // ─── createRole() ─────────────────────────────────────────────────────────

  describe('createRole()', () => {
    it('calls roleRepository.createRole with correct data and returns result', async () => {
      mockCreate.mockResolvedValueOnce(testRole);

      const data = {
        name: 'Admin',
        permissions: ['read', 'write', 'manage_users'] as any[],
        level: 1,
        description: 'Full system access',
      };
      const result = await RoleService.createRole(data);

      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(testRole);
    });

    it('propagates errors from repository', async () => {
      mockCreate.mockRejectedValueOnce(new Error('permission-denied'));

      await expect(
        RoleService.createRole({ name: 'Test', permissions: [], level: 1 })
      ).rejects.toThrow('permission-denied');
    });
  });

  // ─── getRole() ────────────────────────────────────────────────────────────

  describe('getRole()', () => {
    it('returns role when found', async () => {
      mockGet.mockResolvedValueOnce(testRole);

      const result = await RoleService.getRole('role-1');

      expect(mockGet).toHaveBeenCalledWith('role-1');
      expect(result).toEqual(testRole);
    });

    it('returns null when role does not exist', async () => {
      mockGet.mockResolvedValueOnce(null);

      const result = await RoleService.getRole('nonexistent');

      expect(result).toBeNull();
    });
  });

  // ─── updateRole() ─────────────────────────────────────────────────────────

  describe('updateRole()', () => {
    it('calls roleRepository.updateRole with correct id and data', async () => {
      mockUpdate.mockResolvedValueOnce(undefined);

      const updateData = { name: 'Super Admin', permissions: ['read', 'write'] as any[] };
      await RoleService.updateRole('role-1', updateData);

      expect(mockUpdate).toHaveBeenCalledWith('role-1', updateData);
    });

    it('propagates errors from repository', async () => {
      mockUpdate.mockRejectedValueOnce(new Error('not-found'));

      await expect(RoleService.updateRole('bad-id', {})).rejects.toThrow('not-found');
    });
  });

  // ─── deleteRole() ─────────────────────────────────────────────────────────

  describe('deleteRole()', () => {
    it('calls roleRepository.deleteRole with correct id', async () => {
      mockDelete.mockResolvedValueOnce(undefined);

      await RoleService.deleteRole('role-1');

      expect(mockDelete).toHaveBeenCalledWith('role-1');
    });
  });

  // ─── getAllRoles() ────────────────────────────────────────────────────────

  describe('getAllRoles()', () => {
    it('returns all roles ordered by level', async () => {
      const list = [testRole, testRole2];
      mockGetAll.mockResolvedValueOnce(list);

      const result = await RoleService.getAllRoles();

      expect(mockGetAll).toHaveBeenCalled();
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Admin');
    });

    it('returns empty array when no roles exist', async () => {
      mockGetAll.mockResolvedValueOnce([]);

      const result = await RoleService.getAllRoles();

      expect(result).toHaveLength(0);
    });
  });

  // ─── getRoleNames() ───────────────────────────────────────────────────────

  describe('getRoleNames()', () => {
    it('returns array of role name strings', async () => {
      mockGetByIds.mockResolvedValueOnce([testRole, testRole2]);

      const result = await RoleService.getRoleNames(['role-1', 'role-2']);

      expect(mockGetByIds).toHaveBeenCalledWith(['role-1', 'role-2']);
      expect(result).toEqual(['Admin', 'Manager']);
    });

    it('returns empty array when no roleIds provided', async () => {
      mockGetByIds.mockResolvedValueOnce([]);

      const result = await RoleService.getRoleNames([]);

      expect(result).toEqual([]);
    });
  });

  // ─── getPermissions() ────────────────────────────────────────────────────

  describe('getPermissions()', () => {
    it('returns unique permissions from multiple roles', async () => {
      mockGetByIds.mockResolvedValueOnce([testRole, testRole2]);

      const result = await RoleService.getPermissions(['role-1', 'role-2']);

      // Admin has read, write, manage_users; Manager has read, write — union = 3 unique
      expect(result).toHaveLength(3);
      expect(result).toContain('read');
      expect(result).toContain('write');
      expect(result).toContain('manage_users');
    });

    it('returns empty array when roles have no permissions', async () => {
      mockGetByIds.mockResolvedValueOnce([{ ...testRole, permissions: [] }]);

      const result = await RoleService.getPermissions(['role-1']);

      expect(result).toHaveLength(0);
    });
  });

  // ─── hasPermission() ─────────────────────────────────────────────────────

  describe('hasPermission()', () => {
    it('returns true when permission exists in roles', async () => {
      mockHasPermission.mockResolvedValueOnce(true);

      const result = await RoleService.hasPermission(['role-1'], 'manage_users');

      expect(mockHasPermission).toHaveBeenCalledWith(['role-1'], 'manage_users');
      expect(result).toBe(true);
    });

    it('returns false when permission does not exist', async () => {
      mockHasPermission.mockResolvedValueOnce(false);

      const result = await RoleService.hasPermission(['role-2'], 'manage_users');

      expect(result).toBe(false);
    });
  });

  // ─── getRoleByName() ─────────────────────────────────────────────────────

  describe('getRoleByName()', () => {
    it('returns role when found by name', async () => {
      mockGetByName.mockResolvedValueOnce(testRole);

      const result = await RoleService.getRoleByName('Admin');

      expect(mockGetByName).toHaveBeenCalledWith('Admin');
      expect(result).toEqual(testRole);
    });

    it('returns null when name not found', async () => {
      mockGetByName.mockResolvedValueOnce(null);

      const result = await RoleService.getRoleByName('Nonexistent');

      expect(result).toBeNull();
    });
  });
});
