import { initializeApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import { getFunctions } from 'firebase/functions';
import type { Functions } from 'firebase/functions';

// Load environment variables for Node.js environment (e.g., seed scripts)
if (typeof process !== 'undefined' && process.env) {
  try {
    const dotenv = await import('dotenv');
    dotenv.config();
  } catch (e) {
    // dotenv not available or already loaded
  }
}

/**
 * Get environment variable from either Vite (import.meta.env) or Node.js (process.env)
 */
const getEnv = (key: string): string | undefined => {
  // Check if running in Vite environment
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    return import.meta.env[key] as string;
  }
  // Fallback to Node.js environment
  return process.env[key];
};

/**
 * Firebase configuration from environment variables
 */
const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY'),
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnv('VITE_FIREBASE_APP_ID'),
};

/**
 * Validate Firebase configuration
 */
const validateConfig = () => {
  const requiredKeys = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ];

  const missingKeys = requiredKeys.filter(
    (key) => !firebaseConfig[key as keyof typeof firebaseConfig]
  );

  if (missingKeys.length > 0) {
    throw new Error(
      `Missing Firebase configuration keys: ${missingKeys.join(', ')}. ` +
      'Please check your .env file and ensure all VITE_FIREBASE_* variables are set.'
    );
  }
};

// Validate configuration before initialization
validateConfig();

/**
 * Initialize Firebase App
 */
export const app: FirebaseApp = initializeApp(firebaseConfig);

/**
 * Initialize Firestore Database
 */
export const db: Firestore = getFirestore(app);

/**
 * Initialize Firebase Authentication
 */
export const auth: Auth = getAuth(app);

/**
 * Initialize Firebase Functions
 */
export const functions: Functions = getFunctions(app);

/**
 * Connect to Firebase Emulators (for testing)
 */
if (getEnv('FIRESTORE_EMULATOR_HOST') || getEnv('VITE_USE_EMULATOR') === 'true') {
  const { connectFirestoreEmulator } = await import('firebase/firestore');
  const { connectAuthEmulator } = await import('firebase/auth');
  const { connectFunctionsEmulator } = await import('firebase/functions');

  try {
    const firestoreHost = getEnv('FIRESTORE_EMULATOR_HOST') || '127.0.0.1:8080';
    const [host, portStr] = firestoreHost.split(':');
    const port = parseInt(portStr || '8080', 10);

    connectFirestoreEmulator(db, host, port);
    console.log(`✅ Connected to Firestore emulator at ${host}:${port}`);
  } catch (error: any) {
    if (!error.message?.includes('already been called')) {
      console.warn('Failed to connect to Firestore emulator:', error);
    }
  }

  try {
    const authHost = getEnv('FIREBASE_AUTH_EMULATOR_HOST') || 'http://127.0.0.1:9099';
    connectAuthEmulator(auth, authHost, { disableWarnings: true });
    console.log(`✅ Connected to Auth emulator at ${authHost}`);
  } catch (error: any) {
    if (!error.message?.includes('already been called')) {
      console.warn('Failed to connect to Auth emulator:', error);
    }
  }

  try {
    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
    console.log('✅ Connected to Functions emulator at 127.0.0.1:5001');
  } catch (error: any) {
    if (!error.message?.includes('already been called')) {
      console.warn('Failed to connect to Functions emulator:', error);
    }
  }
}

/**
 * Export configuration for testing purposes
 */
export { firebaseConfig };
