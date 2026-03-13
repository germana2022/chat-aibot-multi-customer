#!/usr/bin/env tsx
/**
 * Fix Missing User Documents
 * 
 * This script creates Firestore user documents for existing Firebase Auth users.
 * It signs in as each user to get their Auth UID, then creates the Firestore doc.
 */

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import dotenv from 'dotenv';

dotenv.config();

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function fixUserDocuments() {
  console.log('🔧 Fixing missing user documents...\n');

  try {
    // Get all customers and roles
    const customersSnapshot = await getDocs(collection(db, 'customers'));
    const rolesSnapshot = await getDocs(collection(db, 'roles'));

    const customers = customersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const roles = rolesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (customers.length === 0 || roles.length === 0) {
      console.error('❌ No customers or roles found. Run seed-db first.');
      process.exit(1);
    }

    const adminRole = roles.find(r => r.name === 'Admin');
    const managerRole = roles.find(r => r.name === 'Manager');
    const commonRole = roles.find(r => r.name === 'Common User');

    console.log(`Found ${customers.length} customers and ${roles.length} roles\n`);

    // Define users to create/update
    const users = [
      {
        email: 'admin@company1.com',
        password: 'Admin123!',
        name: 'Admin User',
        customerId: customers[0].id,
        roleIds: [adminRole!.id],
      },
      {
        email: 'manager@company1.com',
        password: 'Manager123!',
        name: 'Manager User',
        customerId: customers[0].id,
        roleIds: [managerRole!.id],
      },
      {
        email: 'user@company1.com',
        password: 'User123!',
        name: 'Common User',
        customerId: customers[0].id,
        roleIds: [commonRole!.id],
      },
      {
        email: 'admin@company2.com',
        password: 'Admin123!',
        name: 'Admin User 2',
        customerId: customers[1].id,
        roleIds: [adminRole!.id],
      },
    ];

    console.log('Creating user documents with correct UIDs...\n');

    for (const userData of users) {
      try {
        // Sign in to get the Firebase Auth UID
        const userCredential = await signInWithEmailAndPassword(
          auth,
          userData.email,
          userData.password
        );

        const uid = userCredential.user.uid;
        
        const userDoc = {
          id: uid,
          email: userData.email,
          name: userData.name,
          customerId: userData.customerId,
          roleIds: userData.roleIds,
          isActive: true,
          createdAt: new Date().toISOString(),
        };

        // Create document with UID as document ID
        await setDoc(doc(db, 'users', uid), userDoc, { merge: true });
        
        console.log(`✅ Created user document: ${userData.email}`);
        console.log(`   UID: ${uid}`);

        // Clean up old incorrectly named documents
        const oldDocId = userData.email.replace(/[@.]/g, '_');
        try {
          await deleteDoc(doc(db, 'users', oldDocId));
          console.log(`   🗑️  Deleted old document: ${oldDocId}`);
        } catch {
          // Old doc might not exist, ignore
        }

        // Sign out
        await signOut(auth);
        
      } catch (error: any) {
        console.error(`❌ Error for ${userData.email}:`, error.message);
      }
    }

    console.log('\n✨ User documents fixed successfully!');
    console.log('\n📋 You can now log in with:');
    console.log('  admin@company1.com / Admin123!');
    console.log('  manager@company1.com / Manager123!');
    console.log('  user@company1.com / User123!');
    console.log('  admin@company2.com / Admin123!\n');
    
    process.exit(0);
  } catch (error) {
    console.error('💥 Error:', error);
    process.exit(1);
  }
}

fixUserDocuments();
