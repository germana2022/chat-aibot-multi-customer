/**
 * CustomerService Unit Tests
 *
 * Tests business logic for customer management with mocked Firebase repositories.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { CustomerService } from './customerService';

// Mock the firestore repository index
vi.mock('../data/firestore', () => ({
  customerRepository: {
    createCustomer: vi.fn(),
    getCustomer: vi.fn(),
    getAllCustomers: vi.fn(),
    updateCustomer: vi.fn(),
    deactivateCustomer: vi.fn(),
    deleteCustomer: vi.fn(),
  },
}));

import { customerRepository } from '../data/firestore';

const mockCreate = vi.mocked(customerRepository.createCustomer);
const mockGet = vi.mocked(customerRepository.getCustomer);
const mockGetAll = vi.mocked(customerRepository.getAllCustomers);
const mockUpdate = vi.mocked(customerRepository.updateCustomer);
const mockDeactivate = vi.mocked(customerRepository.deactivateCustomer);

const testCustomer = {
  id: 'customer-1',
  name: 'Acme Corp',
  isActive: true,
  createdAt: new Date(),
  settings: {
    maxUsers: 100,
    features: ['chat', 'analytics'],
  },
};

describe('CustomerService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ─── createCustomer() ─────────────────────────────────────────────────────

  describe('createCustomer()', () => {
    it('calls customerRepository.createCustomer with correct data and returns result', async () => {
      mockCreate.mockResolvedValueOnce(testCustomer);

      const data = { name: 'Acme Corp', isActive: true, settings: { maxUsers: 100, features: ['chat'] } };
      const result = await CustomerService.createCustomer(data);

      expect(mockCreate).toHaveBeenCalledWith(data);
      expect(result).toEqual(testCustomer);
    });

    it('propagates errors from repository', async () => {
      mockCreate.mockRejectedValueOnce(new Error('permission-denied'));

      await expect(CustomerService.createCustomer({ name: 'Test' })).rejects.toThrow('permission-denied');
    });
  });

  // ─── getCustomer() ────────────────────────────────────────────────────────

  describe('getCustomer()', () => {
    it('returns customer when found', async () => {
      mockGet.mockResolvedValueOnce(testCustomer);

      const result = await CustomerService.getCustomer('customer-1');

      expect(mockGet).toHaveBeenCalledWith('customer-1');
      expect(result).toEqual(testCustomer);
    });

    it('returns null when customer does not exist', async () => {
      mockGet.mockResolvedValueOnce(null);

      const result = await CustomerService.getCustomer('nonexistent');

      expect(result).toBeNull();
    });
  });

  // ─── updateCustomer() ─────────────────────────────────────────────────────

  describe('updateCustomer()', () => {
    it('calls customerRepository.updateCustomer with correct id and data', async () => {
      mockUpdate.mockResolvedValueOnce(undefined);

      const updateData = { name: 'New Name', isActive: false };
      await CustomerService.updateCustomer('customer-1', updateData);

      expect(mockUpdate).toHaveBeenCalledWith('customer-1', updateData);
    });

    it('updates settings correctly', async () => {
      mockUpdate.mockResolvedValueOnce(undefined);

      const settings = { maxUsers: 500, features: ['chat', 'analytics', 'advanced_ai'] };
      await CustomerService.updateCustomer('customer-1', { settings });

      expect(mockUpdate).toHaveBeenCalledWith('customer-1', { settings });
    });
  });

  // ─── getAllCustomers() ────────────────────────────────────────────────────

  describe('getAllCustomers()', () => {
    it('returns full list when activeOnly is false (default)', async () => {
      const list = [testCustomer, { ...testCustomer, id: 'customer-2', isActive: false }];
      mockGetAll.mockResolvedValueOnce(list);

      const result = await CustomerService.getAllCustomers();

      expect(mockGetAll).toHaveBeenCalledWith(false);
      expect(result).toHaveLength(2);
    });

    it('passes activeOnly=true to repository when specified', async () => {
      mockGetAll.mockResolvedValueOnce([testCustomer]);

      const result = await CustomerService.getAllCustomers(true);

      expect(mockGetAll).toHaveBeenCalledWith(true);
      expect(result).toHaveLength(1);
    });
  });

  // ─── deactivateCustomer() ─────────────────────────────────────────────────

  describe('deactivateCustomer()', () => {
    it('calls customerRepository.deactivateCustomer with correct id', async () => {
      mockDeactivate.mockResolvedValueOnce(undefined);

      await CustomerService.deactivateCustomer('customer-1');

      expect(mockDeactivate).toHaveBeenCalledWith('customer-1');
    });
  });

  // ─── isCustomerActive() ───────────────────────────────────────────────────

  describe('isCustomerActive()', () => {
    it('returns true when customer is active', async () => {
      mockGet.mockResolvedValueOnce(testCustomer);

      const result = await CustomerService.isCustomerActive('customer-1');

      expect(result).toBe(true);
    });

    it('returns false when customer is inactive', async () => {
      mockGet.mockResolvedValueOnce({ ...testCustomer, isActive: false });

      const result = await CustomerService.isCustomerActive('customer-1');

      expect(result).toBe(false);
    });

    it('returns false when customer does not exist', async () => {
      mockGet.mockResolvedValueOnce(null);

      const result = await CustomerService.isCustomerActive('nonexistent');

      expect(result).toBe(false);
    });
  });
});
