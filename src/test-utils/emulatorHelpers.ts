/**
 * Emulator Helper Utilities for Integration Tests
 * 
 * Manages connection to Firebase emulators and test environment setup.
 */

import { initializeApp, getApps, deleteApp, type FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  connectFirestoreEmulator, 
  type Firestore,
  collection,
  getDocs,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { 
  getAuth, 
  connectAuthEmulator,
  type Auth
} from 'firebase/auth';

// Emulator configuration
const EMULATOR_CONFIG = {
  firestore: {
    host: '127.0.0.1',
    port: 8080,
  },
  auth: {
    host: '127.0.0.1',
    port: 9099,
  },
};

// Test Firebase config
const TEST_FIREBASE_CONFIG = {
  apiKey: 'test-api-key',
  authDomain: 'test-project.firebaseapp.com',
  projectId: 'test-project',
  storageBucket: 'test-project.appspot.com',
  messagingSenderId: '123456789',
  appId: 'test-app-id',
};

let testApp: FirebaseApp | null = null;
let testDb: Firestore | null = null;
let testAuth: Auth | null = null;
let emulatorConnected = false;

/**
 * Initialize test Firebase app with emulators
 */
export function initializeTestApp(): { app: FirebaseApp; db: Firestore; auth: Auth } {
  // Clean up existing apps
  const apps = getApps();
  apps.forEach(app => deleteApp(app));

  // Create new test app
  testApp = initializeApp(TEST_FIREBASE_CONFIG, 'test-app');
  testDb = getFirestore(testApp);
  testAuth = getAuth(testApp);

  // Connect to emulators (only once)
  if (!emulatorConnected) {
    try {
      connectFirestoreEmulator(testDb, EMULATOR_CONFIG.firestore.host, EMULATOR_CONFIG.firestore.port);
      connectAuthEmulator(testAuth, `http://${EMULATOR_CONFIG.auth.host}:${EMULATOR_CONFIG.auth.port}`, {
        disableWarnings: true,
      });
      emulatorConnected = true;
      console.log('✅ Connected to Firebase emulators');
    } catch (error: any) {
      // Emulator already connected
      if (!error.message?.includes('already been called')) {
        throw error;
      }
    }
  }

  return { app: testApp, db: testDb, auth: testAuth };
}

/**
 * Get test Firestore instance
 */
export function getTestFirestore(): Firestore {
  if (!testDb) {
    const { db } = initializeTestApp();
    return db;
  }
  return testDb;
}

/**
 * Get test Auth instance
 */
export function getTestAuth(): Auth {
  if (!testAuth) {
    const { auth } = initializeTestApp();
    return auth;
  }
  return testAuth;
}

/**
 * Clean up all test data from Firestore
 */
export async function cleanupTestData(): Promise<void> {
  const db = getTestFirestore();
  
  const collections = ['conversations', 'messages', 'users', 'customers'];
  
  for (const collectionName of collections) {
    try {
      const snapshot = await getDocs(collection(db, collectionName));
      const deletePromises = snapshot.docs.map(docSnapshot => 
        deleteDoc(doc(db, collectionName, docSnapshot.id))
      );
      await Promise.all(deletePromises);
    } catch (error) {
      console.error(`Error cleaning up ${collectionName}:`, error);
    }
  }
}

/**
 * Cleanup and close test app
 */
export async function teardownTestApp(): Promise<void> {
  await cleanupTestData();
  
  if (testApp) {
    await deleteApp(testApp);
    testApp = null;
    testDb = null;
    testAuth = null;
  }
}

/**
 * Check if emulator is running
 */
export async function isEmulatorRunning(): Promise<boolean> {
  try {
    const response = await fetch(`http://${EMULATOR_CONFIG.firestore.host}:${EMULATOR_CONFIG.firestore.port}`);
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Wait for emulator to be ready
 */
export async function waitForEmulator(maxAttempts: number = 30, delayMs: number = 1000): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    if (await isEmulatorRunning()) {
      console.log('✅ Firebase emulator is ready');
      return;
    }
    console.log(`⏳ Waiting for Firebase emulator... (${i + 1}/${maxAttempts})`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
  
  throw new Error('Firebase emulator did not start in time. Please run: firebase emulators:start');
}
