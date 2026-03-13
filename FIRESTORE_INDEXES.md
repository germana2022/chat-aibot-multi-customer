# Firestore Indexes Setup

## Required Indexes

Your admin user management page needs composite indexes for efficient queries.

## Option 1: Use the Firebase Console Link (Easiest)

When you see the error in your browser console, Firebase provides a direct link to create the index. Look for a message like:

```
The query requires an index. You can create it here: https://console.firebase.google.com/...
```

Click that link - it will auto-fill all the settings for you!

## Option 2: Deploy via Firebase CLI

1. **Install Firebase CLI** (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Initialize Firestore** (if not already done):
   ```bash
   firebase init firestore
   ```
   - Select your project
   - Accept default rules file
   - Accept default indexes file

4. **Deploy the indexes**:
   ```bash
   firebase deploy --only firestore:indexes
   ```

## Option 3: Create Manually in Firebase Console

1. Go to: https://console.firebase.google.com/
2. Select your project: **chatapp-1e707**
3. Navigate to: **Firestore Database** → **Indexes** tab
4. Click **"Create Index"**

### Index 1: Users by Customer (sorted by name)
- **Collection ID**: `users`
- **Fields to index**:
  1. Field: `customerId`, Order: **Ascending**
  2. Field: `name`, Order: **Ascending**
- **Query scope**: Collection
- Click **Create**

### Index 2: Active Users by Customer (sorted by name)
- **Collection ID**: `users`
- **Fields to index**:
  1. Field: `customerId`, Order: **Ascending**
  2. Field: `isActive`, Order: **Ascending**
  3. Field: `name`, Order: **Ascending**
- **Query scope**: Collection
- Click **Create**

## Index Build Time

After creating indexes:
- Small databases: **1-2 minutes**
- Your current setup (4 users): **~30 seconds**
- The console will show **"Building..."** status
- Wait for status to change to **"Enabled"**

## Verification

After indexes are created, refresh your admin page at:
http://localhost:5175/admin/users

The user table should load successfully!

## Troubleshooting

If you still see errors after creating indexes:
1. Check index status is **"Enabled"** (not "Building" or "Error")
2. Clear browser cache and refresh
3. Check browser console for different error messages
4. Verify you're logged in with a test user
