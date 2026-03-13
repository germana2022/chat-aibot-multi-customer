/**
 * Customer (Tenant) Type Definitions
 * 
 * Each customer represents a separate company/organization in the multi-tenant system.
 * Users belong to exactly one customer.
 */

import type { Timestamp } from 'firebase/firestore';

/**
 * Customer entity stored in Firestore
 */
export interface Customer {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  settings?: CustomerSettings;
}

/**
 * Customer-specific settings and configurations
 */
export interface CustomerSettings {
  maxUsers?: number;
  features?: string[];
  theme?: {
    primaryColor?: string;
    logoUrl?: string;
  };
}

/**
 * Firestore document version (with Timestamp instead of Date)
 */
export interface CustomerDocument {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: Timestamp;
  settings?: CustomerSettings;
}

/**
 * Data required to create a new customer
 */
export interface CreateCustomerData {
  name: string;
  isActive?: boolean;
  settings?: CustomerSettings;
}

/**
 * Data for updating a customer
 */
export interface UpdateCustomerData {
  name?: string;
  isActive?: boolean;
  settings?: CustomerSettings;
}
