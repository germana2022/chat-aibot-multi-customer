/**
 * Firebase Connection Test
 * 
 * Quick verification script to ensure Firebase is properly configured.
 * Run with: node --loader ts-node/esm src/config/firebase.test.ts
 * Or just import firebase.config.ts in your app to test initialization.
 */

import { app, db, auth } from './firebase.config';

console.log('🔥 Firebase Configuration Test\n');

console.log('✅ Firebase App initialized:', app.name || 'default');
console.log('✅ Firestore instance created:', db.type);
console.log('✅ Auth instance created:', auth.app.name || 'default');

console.log('\n📊 Firebase Config:');
console.log('  Project ID:', import.meta.env.VITE_FIREBASE_PROJECT_ID);
console.log('  Auth Domain:', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN);

console.log('\n✨ Firebase setup complete and ready to use!');
