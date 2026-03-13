#!/usr/bin/env tsx
/**
 * Database Seeding Script
 * 
 * This script initializes the Firebase Firestore database with:
 * - Default customers (Company 1, Company 2)
 * - Default roles (Admin, Manager, Supervisor, Common User)
 * - Test users with Firebase Authentication
 * 
 * Usage:
 *   1. Ensure your .env file has all Firebase configuration
 *   2. Run: pnpm seed-db
 *   or: npx tsx scripts/seed-db.ts
 * 
 * Note: This script is safe to run multiple times - existing users will be skipped.
 */

import { seedDatabase } from '../src/data/seed';

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║     Firebase Database Initialization Script          ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  try {
    const result = await seedDatabase({
      customers: true,
      roles: true,
      users: true,
    });

    if (result.success) {
      console.log('\n╔════════════════════════════════════════════════════════╗');
      console.log('║                ✅ SEEDING COMPLETE                    ║');
      console.log('╚════════════════════════════════════════════════════════╝');
      console.log('\n📋 Test Accounts Created:\n');
      console.log('Company 1:');
      console.log('  Admin:   admin@company1.com / Admin123!');
      console.log('  Manager: manager@company1.com / Manager123!');
      console.log('  User:    user@company1.com / User123!\n');
      console.log('Company 2:');
      console.log('  Admin:   admin@company2.com / Admin123!\n');
      console.log('🚀 You can now log in with any of these accounts!\n');
      process.exit(0);
    } else {
      console.error('\n❌ Seeding failed. Check the errors above.');
      process.exit(1);
    }
  } catch (error) {
    console.error('\n💥 Fatal error during seeding:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('💥 Unhandled rejection:', error);
  process.exit(1);
});

// Run the script
main();
