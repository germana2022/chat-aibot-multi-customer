/**
 * Integration Test Setup
 * 
 * Runs before all integration tests to initialize Firebase emulators
 * and set up the test environment.
 */

import { beforeAll, afterAll, beforeEach } from 'vitest';
import { waitForEmulator } from '../test-utils/emulatorHelpers';
import { db } from '../config/firebase.config';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

/**
 * Clean up all test data from Firestore
 */
async function cleanupTestData(): Promise<void> {
  const collections = ['conversations', 'messages', 'users', 'customers'];
  
  for (const collectionName of collections) {
    try {
      const snapshot = await getDocs(collection(db, collectionName));
      const deletePromises = snapshot.docs.map(docSnapshot => 
        deleteDoc(doc(db, collectionName, docSnapshot.id))
      );
      await Promise.all(deletePromises);
    } catch (error) {
      // Ignore errors during cleanup
    }
  }
}

// Global setup before all tests
beforeAll(async () => {
  console.log('\n🚀 Setting up integration test environment...\n');
  
  // Wait for emulator to be ready
  await waitForEmulator();
  
  console.log('✅ Integration test environment ready\n');
}, 60000); // 60 second timeout for setup

// Clean up data after each test to avoid interference
afterEach(async () => {
  await cleanupTestData();
}, 60000); // 60 second timeout for cleanup

// Global teardown after all tests
afterAll(async () => {
  console.log('\n🧹 Cleaning up integration test environment...\n');
  
  await cleanupTestData();
  
  console.log('✅ Integration test cleanup complete\n');
}, 30000);
