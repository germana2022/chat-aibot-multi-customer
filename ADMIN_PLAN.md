# Admin User Management Page - Implementation Plan

## 📊 Design Analysis

### Mockup Breakdown

**Layout Structure:**
- Left sidebar navigation (~200px width)
- Main content area (fluid, full height)
- Top header bar (~60px height)

**Key Components Identified:**

1. **AdminLayout** (New - Main container)
   - Sidebar navigation
   - Header bar
   - Content area

2. **AdminSidebar** (New)
   - Logo/branding
   - Navigation menu items (Users, Customers, Roles, Analytics, Settings)
   - Active state highlighting

3. **AdminHeader** (New)
   - Page title
   - Search bar
   - Notification icon
   - Help icon
   - User avatar/profile

4. **UserManagementPage** (New - Main page)
   - Stats cards section
   - Filter controls
   - User table
   - Pagination

5. **StatCard** (Already exists! ✅)
   - Reuse existing component from src/components/StatCard/

6. **UserTable** (New)
   - Sortable columns
   - Avatar with initials
   - Role badges
   - Status indicators
   - Action menu

7. **RoleBadge** (New - Small component)
   - Color-coded role badges (ADMIN, EDITOR, VIEWER)

8. **StatusIndicator** (New - Small component)
   - Active, Inactive, Suspended states

9. **UserActionMenu** (New)
   - Three-dot menu
   - Edit, Deactivate, Delete actions

10. **UserFormModal** (New - Future)
    - Add/Edit user form

---

## 🎨 Design Tokens Extracted

### Colors
```css
/* Primary */
--primary-blue: #3B82F6;
--primary-blue-hover: #2563EB;
--primary-blue-light: #DBEAFE;

/* Role Badge Colors */
--role-admin: #8B5CF6;      /* Purple */
--role-editor: #3B82F6;     /* Blue */
--role-viewer: #6B7280;     /* Gray */
--role-manager: #10B981;    /* Green */

/* Status Colors */
--status-active: #10B981;      /* Green */
--status-inactive: #6B7280;    /* Gray */
--status-suspended: #EF4444;   /* Red */

/* Background Colors */
--bg-primary: #FFFFFF;
--bg-secondary: #F9FAFB;
--bg-sidebar: #F3F4F6;
--bg-hover: #F3F4F6;

/* Text Colors */
--text-primary: #111827;
--text-secondary: #6B7280;
--text-tertiary: #9CA3AF;

/* Border Colors */
--border-light: #E5E7EB;
--border-medium: #D1D5DB;
```

### Typography
```css
/* Font Family */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Spacing
```css
--spacing-xs: 0.25rem;   /* 4px */
--spacing-sm: 0.5rem;    /* 8px */
--spacing-md: 1rem;      /* 16px */
--spacing-lg: 1.5rem;    /* 24px */
--spacing-xl: 2rem;      /* 32px */
--spacing-2xl: 3rem;     /* 48px */
```

### Shadows
```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
--shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
```

### Border Radius
```css
--radius-sm: 0.25rem;    /* 4px */
--radius-md: 0.375rem;   /* 6px */
--radius-lg: 0.5rem;     /* 8px */
--radius-xl: 0.75rem;    /* 12px */
--radius-full: 9999px;   /* Circular */
```

---

## 🏗️ Component Architecture

### File Structure
```
src/
├── pages/
│   ├── Admin/
│   │   ├── AdminDashboard.tsx          # Main admin container
│   │   ├── AdminDashboard.module.css
│   │   ├── UserManagement/
│   │   │   ├── UserManagementPage.tsx
│   │   │   └── UserManagementPage.module.css
│   │   ├── CustomerManagement/         # Future
│   │   └── RoleManagement/             # Future
│   ├── Chat/
│   └── Login/
├── components/
│   ├── AdminLayout/
│   │   ├── AdminLayout.tsx
│   │   ├── AdminLayout.module.css
│   │   ├── AdminSidebar.tsx
│   │   ├── AdminSidebar.module.css
│   │   ├── AdminHeader.tsx
│   │   └── AdminHeader.module.css
│   ├── UserTable/
│   │   ├── UserTable.tsx
│   │   ├── UserTable.module.css
│   │   ├── UserTableRow.tsx
│   │   └── UserActionMenu.tsx
│   ├── RoleBadge/
│   │   ├── RoleBadge.tsx
│   │   └── RoleBadge.module.css
│   ├── StatusIndicator/
│   │   ├── StatusIndicator.tsx
│   │   └── StatusIndicator.module.css
│   ├── Avatar/
│   │   ├── Avatar.tsx
│   │   └── Avatar.module.css
│   └── StatCard/                       # Already exists ✅
│       ├── StatCard.tsx
│       └── StatCard.module.css
├── hooks/
│   └── useUserManagement.ts            # Custom hook for user data
└── styles/
    └── admin-tokens.css                # Design tokens
```

---

## 🔧 Implementation Options

### Option 1: Full Custom Implementation
**Pros:**
- Complete control over design
- Lightweight, no extra dependencies
- Matches existing codebase style
- Better for learning

**Cons:**
- More code to write
- Need to handle all edge cases
- Longer initial development time

**Recommended for:** This project (consistent with current approach)

### Option 2: UI Component Library
**Options:** Headless UI, Radix UI, Material-UI
**Pros:**
- Pre-built accessible components
- Less code to write
- Battle-tested components

**Cons:**
- Extra dependencies
- Larger bundle size
- May need style overrides
- Inconsistent with current minimal approach

**Recommended for:** Large-scale enterprise apps

### Option 3: Table Library
**Options:** TanStack Table (React Table v8)
**Pros:**
- Advanced features (sorting, filtering, pagination)
- Headless (bring your own UI)
- Type-safe

**Cons:**
- Learning curve
- Extra dependency
- May be overkill for simple table

**Recommended for:** Complex data tables with advanced features

---

## 📋 Implementation Phases

### Phase 1: Design System Setup ⏱️ ~1 hour
- [ ] Create admin-tokens.css with design variables
- [ ] Update index.css with global admin styles
- [ ] Test color palette and typography

### Phase 2: Base Layout Components ⏱️ ~3 hours
- [ ] Create AdminLayout component (sidebar + header + content)
- [ ] Create AdminSidebar with navigation
- [ ] Create AdminHeader with search and profile
- [ ] Add routing for /admin paths
- [ ] Implement responsive design (mobile sidebar toggle)

### Phase 3: Small Utility Components ⏱️ ~2 hours
- [ ] Create Avatar component (initials, colors)
- [ ] Create RoleBadge component (color mapping)
- [ ] Create StatusIndicator component (active/inactive/suspended)
- [ ] Create basic button variants (primary, secondary, outline)

### Phase 4: User Table Component ⏱️ ~4 hours
- [ ] Create UserTable component
- [ ] Create UserTableRow component
- [ ] Implement column headers (sortable)
- [ ] Add user avatar with initials
- [ ] Add role badges
- [ ] Add status indicators
- [ ] Create UserActionMenu (three-dot menu)
- [ ] Add pagination controls
- [ ] Implement table loading state

### Phase 5: User Management Page ⏱️ ~3 hours
- [ ] Create UserManagementPage component
- [ ] Add stats cards (reuse StatCard component)
- [ ] Add filter controls (status, role dropdowns)
- [ ] Integrate UserTable
- [ ] Connect to UserService
- [ ] Implement search functionality
- [ ] Add "Add New User" button
- [ ] Handle loading and error states

### Phase 6: User Management Logic ⏱️ ~3 hours
- [ ] Create useUserManagement custom hook
- [ ] Implement user fetching with pagination
- [ ] Implement filtering by status and role
- [ ] Implement search by name/email
- [ ] Implement sorting (by name, email, last active)
- [ ] Add real-time updates (optional - Firestore listeners)
- [ ] Add optimistic updates

### Phase 7: User Actions ⏱️ ~4 hours
- [ ] Create UserFormModal component (add/edit)
- [ ] Implement "Add New User" flow
- [ ] Implement "Edit User" action
- [ ] Implement "Deactivate User" action
- [ ] Implement "Delete User" action (with confirmation)
- [ ] Add form validation
- [ ] Add error handling and toast notifications

### Phase 8: Access Control ⏱️ ~2 hours
- [ ] Add admin-only route protection
- [ ] Check user permissions (Admin/Manager only)
- [ ] Hide actions based on user role
- [ ] Add "Access Denied" page for non-admins

### Phase 9: Additional Features ⏱️ ~3 hours
- [ ] Add bulk actions (select multiple users)
- [ ] Add export to CSV functionality
- [ ] Add user activity timeline
- [ ] Add email invitation system
- [ ] Implement user impersonation (for admins)

### Phase 10: Testing & Polish ⏱️ ~2 hours
- [ ] Test all user flows
- [ ] Test responsive design
- [ ] Test edge cases (no users, single user, etc.)
- [ ] Add loading skeletons
- [ ] Add empty states
- [ ] Optimize performance
- [ ] Update tests

**Total Estimated Time:** ~27 hours for full implementation

---

## 🚀 Recommended Approach

### Immediate Next Steps (MVP):

1. **Start with Phase 1 & 2** - Layout foundation
2. **Then Phase 3 & 4** - Table components
3. **Then Phase 5** - User Management page (read-only first)
4. **Then Phase 7** - User actions (CRUD)
5. **Polish later** - Phase 9 features optional

### Tech Stack (Confirmed):
- ✅ Preact (existing)
- ✅ Firebase/Firestore (existing)
- ✅ CSS Modules (existing pattern)
- ✅ TypeScript (existing)
- ✅ Preact Router (existing)
- ❌ NO external UI libraries (keep consistent)

### Data Requirements:
- ✅ UserService methods already exist!
- ✅ RoleService for role names/badges
- ✅ CustomerService for customer names
- ⚠️ May need: getAllUsers() method with pagination
- ⚠️ May need: searchUsers(query) method
- ⚠️ May need: filterUsers(status, roleId) method

---

## 🎯 Key Features Priority

### Must Have (MVP):
1. ✅ View all users in table
2. ✅ Search users by name/email
3. ✅ Filter by status (active/inactive)
4. ✅ Filter by role
5. ✅ View user details
6. ✅ Add new user
7. ✅ Edit user (name, email, roles, status)
8. ✅ Deactivate user
9. ✅ Pagination
10. ✅ Admin-only access control

### Should Have:
1. ⭐ Sort table columns
2. ⭐ Delete user (with confirmation)
3. ⭐ Export users to CSV
4. ⭐ Responsive mobile design
5. ⭐ Real-time updates

### Nice to Have:
1. 💡 Bulk actions
2. 💡 User activity log
3. 💡 Email invitations
4. 💡 Advanced filters
5. 💡 User impersonation

---

## 📝 Database Schema Considerations

### Existing User Schema (Good!):
```typescript
interface User {
  id: string;              // Firebase Auth UID
  email: string;
  name: string;
  customerId: string;
  roleIds: string[];
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}
```

### Additional Fields Needed (Optional):
```typescript
interface UserExtended extends User {
  lastActive?: Date;        // For "2 mins ago" display
  status?: 'active' | 'inactive' | 'suspended';  // Explicit status
  avatar?: string;          // Profile picture URL
  metadata?: {
    createdBy?: string;     // Who created this user
    updatedBy?: string;     // Who last updated
    updatedAt?: Date;
  };
}
```

### Queries Needed:
1. Get all users for a customer (paginated)
2. Search users by name or email
3. Filter users by status
4. Filter users by role
5. Sort users by various fields
6. Count total users
7. Count active users

---

## 🔐 Security & Permissions

### Access Control:
- Only **Admin** and **Manager** roles can access admin pages
- Regular users see "Access Denied" page
- Use `useAuth()` hook to check permissions

### Firestore Security Rules:
```javascript
// Only allow admins/managers to list all users
match /users/{userId} {
  allow list: if isAdmin() || isManager();
  allow read: if request.auth.uid == userId || isAdmin() || isManager();
  allow create: if isAdmin();
  allow update: if isAdmin() || (isManager() && !isChangingRole());
  allow delete: if isAdmin();
}
```

---

## 🎨 UI/UX Considerations

1. **Loading States:** Show skeleton loaders while fetching
2. **Empty States:** Show helpful message when no users
3. **Error States:** Display error messages gracefully
4. **Confirmation Dialogs:** Confirm destructive actions (delete, deactivate)
5. **Toast Notifications:** Success/error feedback
6. **Responsive Design:** Mobile-friendly table (stack columns or horizontal scroll)
7. **Accessibility:** Keyboard navigation, ARIA labels, focus management
8. **Search Debouncing:** Delay search by 300ms to reduce queries

---

## 💡 Next Actions

**To start implementation, choose:**

**Option A - Quick Start (Recommended):**
Implement Phase 1-5 for a working read-only admin page first, then add actions.

**Option B - Component-First:**
Build all small components (Avatar, Badges, StatusIndicator) first, then compose into larger components.

**Option C - Feature-Complete:**
Implement all phases sequentially for full admin user management.

Would you like me to:
1. Start with Phase 1 (Design System)?
2. Create the AdminLayout components?
3. Build the UserTable component?
4. Implement the full UserManagementPage?
