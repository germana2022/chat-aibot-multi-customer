/**
 * Customer Repository
 * 
 * Manages customer (tenant) data in Firestore.
 */

import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase.config';
import { BaseRepository } from './base.repository';
import { convertTimestamps } from './utils';
import type { 
  Customer, 
  CustomerDocument, 
  CreateCustomerData, 
  UpdateCustomerData 
} from '../../types/customer.types';

class CustomerRepository extends BaseRepository<CustomerDocument> {
  constructor() {
    super('customers');
  }

  /**
   * Create a new customer
   */
  async createCustomer(data: CreateCustomerData): Promise<Customer> {
    const customerData = {
      name: data.name,
      isActive: data.isActive ?? true,
      createdAt: serverTimestamp(),
      ...(data.settings !== undefined && { settings: data.settings }),
    };

    // Use addDoc directly to avoid the getDoc re-read in BaseRepository.create(),
    // which would fail because the new document ID won't match the user's customerId
    // in the belongsToCustomer() security rule.
    const docRef = await addDoc(collection(db, this.collectionName), customerData);

    return {
      id: docRef.id,
      name: data.name,
      isActive: data.isActive ?? true,
      createdAt: new Date(),
      settings: data.settings,
    };
  }

  /**
   * Get customer by ID
   */
  async getCustomer(id: string): Promise<Customer | null> {
    const doc = await this.getById(id);
    return doc ? this.convertToCustomer(doc) : null;
  }

  /**
   * Get all customers
   */
  async getAllCustomers(activeOnly = false): Promise<Customer[]> {
    let customers: CustomerDocument[];
    
    if (activeOnly) {
      customers = await this.queryDocuments([
        { field: 'isActive', operator: '==', value: true }
      ], { orderByField: 'name', orderDirection: 'asc' });
    } else {
      customers = await this.getAll({ 
        orderByField: 'name', 
        orderDirection: 'asc' 
      });
    }

    return customers.map(doc => this.convertToCustomer(doc));
  }

  /**
   * Update customer
   */
  async updateCustomer(id: string, data: UpdateCustomerData): Promise<void> {
    await this.update(id, data);
  }

  /**
   * Deactivate customer (soft delete)
   */
  async deactivateCustomer(id: string): Promise<void> {
    await this.update(id, { isActive: false });
  }

  /**
   * Delete customer (hard delete)
   */
  async deleteCustomer(id: string): Promise<void> {
    await this.delete(id);
  }

  /**
   * Convert Firestore document to Customer entity
   */
  private convertToCustomer(doc: CustomerDocument): Customer {
    return convertTimestamps<CustomerDocument, Customer>(doc, ['createdAt']);
  }
}

// Export singleton instance
export const customerRepository = new CustomerRepository();
