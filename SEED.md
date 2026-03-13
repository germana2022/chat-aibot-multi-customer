# Database Seeding Guide

This guide explains how to initialize your Firebase Firestore database with test data.

## What Gets Seeded?

The seeding script creates:

### 🏢 Customers (Tenants)
- **Company 1** - Max 50 users, features: chat, analytics
- **Company 2** - Max 100 users, features: chat, analytics, advanced_ai

### 👥 Roles
- **Admin** - Full system access, all permissions
- **Manager** - Manage conversations, users, view analytics
- **Supervisor** - Manage conversations, view analytics
- **Common User** - Create and manage own conversations

### 👤 Test Users

| Email | Password | Customer | Role | Description |
|-------|----------|----------|------|-------------|
| admin@company1.com | Admin123! | Company 1 | Admin | Full admin access |
| manager@company1.com | Manager123! | Company 1 | Manager | Manager privileges |
| user@company1.com | User123! | Company 1 | Common User | Basic user |
| admin@company2.com | Admin123! | Company 2 | Admin | Company 2 admin |

## Prerequisites

1. **Firebase Project Setup**
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable **Authentication** → Email/Password provider
   - Enable **Firestore Database** → Start in test mode (update rules later)

2. **Environment Variables**
   - Copy `.env.example` to `.env` (if not already done)
   - Fill in your Firebase configuration from Firebase Console → Project Settings → Web App

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## Running the Seed Script

### Option 1: Using pnpm (Recommended)

```bash
# Install dependencies first (if not done)
pnpm install

# Run the seed script
pnpm seed-db
```

### Option 2: Using npm/yarn

```bash
# Install tsx globally or as dev dependency
npm install -D tsx

# Run the seed script
npx tsx scripts/seed-db.ts
```

## Expected Output

```
╔════════════════════════════════════════════════════════╗
║     Firebase Database Initialization Script          ║
╚════════════════════════════════════════════════════════╝

🚀 Starting database seed...

🌱 Seeding customers...
✅ Created customer: Company 1 (abc123...)
✅ Created customer: Company 2 (def456...)

🌱 Seeding roles...
✅ Created role: Admin (role123...)
✅ Created role: Manager (role456...)
✅ Created role: Supervisor (role789...)
✅ Created role: Common User (role012...)

🌱 Seeding test users...
✅ Created user: admin@company1.com (Admin User)
✅ Created user: manager@company1.com (Manager User)
✅ Created user: user@company1.com (Common User)
✅ Created user: admin@company2.com (Admin User 2)

✨ Database seed completed successfully!

╔════════════════════════════════════════════════════════╗
║                ✅ SEEDING COMPLETE                    ║
╚════════════════════════════════════════════════════════╝

📋 Test Accounts Created:

Company 1:
  Admin:   admin@company1.com / Admin123!
  Manager: manager@company1.com / Manager123!
  User:    user@company1.com / User123!

Company 2:
  Admin:   admin@company2.com / Admin123!

🚀 You can now log in with any of these accounts!
```

## Running Multiple Times

The script is **idempotent** - safe to run multiple times:

- ✅ **Customers & Roles**: Will add if missing
- ✅ **Users**: Will skip if email already exists in Firebase Auth
- ⚠️ **Passwords**: Cannot be changed via this script (use Firebase Console)

## Manual User Creation

If you need to create additional users programmatically:

```typescript
import { AuthService } from './services/authService';

// Get customer and role IDs from Firestore
const customerId = 'your-customer-id';
const roleIds = ['role-id-1', 'role-id-2'];

// Create user
const user = await AuthService.register({
  email: 'newuser@example.com',
  password: 'SecurePass123!',
  name: 'New User Name',
  customerId: customerId,
  roleIds: roleIds,
});
```

## Verifying the Seed

### Check Firestore Collections

In [Firebase Console](https://console.firebase.google.com/) → Firestore Database:

- `customers` - Should have 2 documents
- `roles` - Should have 4 documents
- `users` - Should have 4+ documents

### Check Firebase Authentication

In Firebase Console → Authentication:

- Should see 4 users with their email addresses
- All users should be "Enabled"

### Test Login

Start the development server and try logging in:

```bash
pnpm dev
```

Navigate to `http://localhost:5173` and log in with:
- Email: `admin@company1.com`
- Password: `Admin123!`

## Troubleshooting

### Error: "Firebase not initialized"
- Check your `.env` file has all required variables
- Restart your terminal after updating `.env`
- Verify variables start with `VITE_` prefix

### Error: "auth/email-already-in-use"
- User already exists - this is expected on re-runs
- Script will skip these users automatically

### Error: "Permission denied"
- Update Firestore security rules to allow writes
- During development, you can use test mode rules (see below)

### Error: Module not found
```bash
# Install dependencies
pnpm install
```

## Firestore Security Rules (Development)

For development, you can use these permissive rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow all reads/writes during development
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Important**: Replace with proper security rules before production!

## Next Steps

After seeding:

1. ✅ Test login with seeded accounts
2. ✅ Verify multi-tenant isolation (users can only see their customer's data)
3. ✅ Test role permissions (admin vs regular user)
4. ✅ Create conversations and messages
5. 🔒 Update Firestore security rules for production

## Production Firestore Rules

For production, implement proper security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to get user's customer ID
    function getUserCustomerId() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.customerId;
    }
    
    // Customers - only own customer
    match /customers/{customerId} {
      allow read: if isAuthenticated() && getUserCustomerId() == customerId;
      allow write: if false; // Only admin can write (implement admin check)
    }
    
    // Roles - read only
    match /roles/{roleId} {
      allow read: if isAuthenticated();
      allow write: if false; // Only admin can write
    }
    
    // Users - only same customer
    match /users/{userId} {
      allow read: if isAuthenticated() && 
                     get(/databases/$(database)/documents/users/$(userId)).data.customerId == getUserCustomerId();
      allow create: if isAuthenticated();
      allow update: if isAuthenticated() && request.auth.uid == userId;
      allow delete: if false; // Prevent deletion
    }
    
    // Conversations - only same customer
    match /conversations/{conversationId} {
      allow read, write: if isAuthenticated() && 
                            resource.data.customerId == getUserCustomerId();
    }
    
    // Messages - only same customer via conversation
    match /messages/{messageId} {
      allow read, write: if isAuthenticated() && 
                            get(/databases/$(database)/documents/conversations/$(resource.data.conversationId)).data.customerId == getUserCustomerId();
    }
  }
}
```

---

## Summary

The database seeding script provides a quick way to initialize your Firebase project with realistic test data. Run `pnpm seed-db` whenever you need to reset or initialize your development database.

For questions or issues, check the Firebase Console logs or application console output.
