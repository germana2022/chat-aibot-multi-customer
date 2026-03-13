/**
 * Customer Service
 * 
 * Business logic for managing customers (tenants) in the multi-tenant system.
 */

import { customerRepository } from '../data/firestore';
import type { Customer, CreateCustomerData, UpdateCustomerData } from '../types';

export class CustomerService {
  /**
   * Create a new customer (Admin only)
   */
  static async createCustomer(data: CreateCustomerData): Promise<Customer> {
    return await customerRepository.createCustomer(data);
  }

  /**
   * Get customer by ID
   */
  static async getCustomer(id: string): Promise<Customer | null> {
    return await customerRepository.getCustomer(id);
  }

  /**
   * Get customer name by ID (for display purposes)
   */
  static async getCustomerName(id: string): Promise<string> {
    const customer = await customerRepository.getCustomer(id);
    return customer?.name || 'Unknown Customer';
  }

  /**
   * Get all customers (Admin only)
   */
  static async getAllCustomers(activeOnly = false): Promise<Customer[]> {
    return await customerRepository.getAllCustomers(activeOnly);
  }

  /**
   * Get active customers only
   */
  static async getActiveCustomers(): Promise<Customer[]> {
    return await customerRepository.getAllCustomers(true);
  }

  /**
   * Update customer (Admin only)
   */
  static async updateCustomer(id: string, data: UpdateCustomerData): Promise<void> {
    await customerRepository.updateCustomer(id, data);
  }

  /**
   * Deactivate customer (soft delete - Admin only)
   */
  static async deactivateCustomer(id: string): Promise<void> {
    await customerRepository.deactivateCustomer(id);
  }

  /**
   * Delete customer (hard delete - Admin only)
   * Warning: This will orphan all users, conversations, and messages
   */
  static async deleteCustomer(id: string): Promise<void> {
    await customerRepository.deleteCustomer(id);
  }

  /**
   * Check if customer exists and is active
   */
  static async isCustomerActive(id: string): Promise<boolean> {
    const customer = await customerRepository.getCustomer(id);
    return customer?.isActive ?? false;
  }
}
