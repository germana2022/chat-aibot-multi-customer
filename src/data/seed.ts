/**
 * Database Seed Script
 * 
 * Initialize Firestore with default customers and roles.
 * Run this once when setting up a new Firebase project.
 * 
 * Usage:
 * - Import and call seedDatabase() from your app initialization
 * - Or create a separate script to run this
 */

import { customerRepository } from './firestore/customer.repository';
import { roleRepository } from './firestore/role.repository';
import { DEFAULT_ROLES } from '../types/role.types';
import { AuthService } from '../services/authService';

/**
 * Seed default customers
 */
async function seedCustomers() {
  console.log('🌱 Seeding customers...');
  
  const customers = [
    {
      name: 'Company 1',
      isActive: true,
      settings: {
        maxUsers: 50,
        features: ['chat', 'analytics'],
      },
    },
    {
      name: 'Company 2',
      isActive: true,
      settings: {
        maxUsers: 100,
        features: ['chat', 'analytics', 'advanced_ai'],
      },
    },
  ];

  for (const customer of customers) {
    try {
      const created = await customerRepository.createCustomer(customer);
      console.log(`✅ Created customer: ${created.name} (${created.id})`);
    } catch (error) {
      console.error(`❌ Error creating customer ${customer.name}:`, error);
    }
  }
}

/**
 * Seed default roles
 */
async function seedRoles() {
  console.log('🌱 Seeding roles...');
  
  for (const role of DEFAULT_ROLES) {
    try {
      const created = await roleRepository.createRole(role);
      console.log(`✅ Created role: ${created.name} (${created.id})`);
    } catch (error) {
      console.error(`❌ Error creating role ${role.name}:`, error);
    }
  }
}

/**
 * Seed test users with Firebase Auth
 */
async function seedUsers() {
  console.log('🌱 Seeding test users...');
  
  // Get customers and roles
  const customers = await customerRepository.getAllCustomers();
  const roles = await roleRepository.getAllRoles();
  
  if (customers.length === 0 || roles.length === 0) {
    console.error('❌ Cannot seed users: customers or roles not found');
    return;
  }

  const adminRole = roles.find(r => r.name === 'Admin');
  const managerRole = roles.find(r => r.name === 'Manager');
  const commonRole = roles.find(r => r.name === 'Common User');

  if (!adminRole || !managerRole || !commonRole) {
    console.error('❌ Cannot seed users: required roles not found');
    return;
  }

  // Test users for each customer
  const testUsers = [
    {
      email: 'admin@company1.com',
      password: 'Admin123!',
      name: 'Admin User',
      customerId: customers[0].id,
      roleIds: [adminRole.id],
    },
    {
      email: 'manager@company1.com',
      password: 'Manager123!',
      name: 'Manager User',
      customerId: customers[0].id,
      roleIds: [managerRole.id],
    },
    {
      email: 'user@company1.com',
      password: 'User123!',
      name: 'Common User',
      customerId: customers[0].id,
      roleIds: [commonRole.id],
    },
    {
      email: 'admin@company2.com',
      password: 'Admin123!',
      name: 'Admin User 2',
      customerId: customers[1].id,
      roleIds: [adminRole.id],
    },
  ];

  for (const userData of testUsers) {
    try {
      const result = await AuthService.register(userData);
      if (result.success && result.user) {
        console.log(`✅ Created user: ${result.user.email} (${result.user.name})`);
      } else {
        console.error(`❌ Error creating user ${userData.email}:`, result.error);
      }
    } catch (error: any) {
      // Check if user already exists
      if (error?.code === 'auth/email-already-in-use') {
        console.log(`⚠️  User already exists: ${userData.email}`);
      } else {
        console.error(`❌ Error creating user ${userData.email}:`, error);
      }
    }
  }
}

/**
 * Main seed function
 */
export async function seedDatabase(options?: {
  customers?: boolean;
  roles?: boolean;
  users?: boolean;
}) {
  const { customers = true, roles = true, users = true } = options || {};

  console.log('🚀 Starting database seed...\n');

  try {
    if (customers) {
      await seedCustomers();
      console.log('');
    }

    if (roles) {
      await seedRoles();
      console.log('');
    }

    if (users) {
      await seedUsers();
      console.log('');
    }

    console.log('✨ Database seed completed successfully!');
    return { success: true };
  } catch (error) {
    console.error('💥 Database seed failed:', error);
    return { success: false, error };
  }
}

/**
 * Check if database is already seeded
 */
export async function isDatabaseSeeded(): Promise<boolean> {
  try {
    const roles = await roleRepository.getAllRoles();
    const customers = await customerRepository.getAllCustomers();
    
    return roles.length > 0 && customers.length > 0;
  } catch (error) {
    console.error('Error checking database seed status:', error);
    return false;
  }
}

/**
 * Seed database if not already seeded
 */
export async function seedDatabaseIfNeeded() {
  const isSeeded = await isDatabaseSeeded();
  
  if (isSeeded) {
    console.log('✅ Database already seeded, skipping...');
    return { success: true, skipped: true };
  }
  
  return await seedDatabase();
}
