# Architecture Documentation

## System Architecture Overview

This document describes the database architecture, multi-tenant data model, and data flow for the Chat Bot application.

---

## 🏗️ System Layers

```
┌─────────────────────────────────────────────┐
│          UI Layer (Preact)                  │
│  ChatPage, LoginPage, Components            │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│       Service Layer (Business Logic)        │
│  ConversationService, MessageService,       │
│  UserService, RoleService, AuthService      │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│     Repository Layer (Data Access)          │
│  ConversationRepository, MessageRepository, │
│  UserRepository, RoleRepository             │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│      Firebase Firestore (Database)          │
│  Collections: customers, roles, users,      │
│  conversations, messages                    │
└─────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema

### Collections Structure

```
firestore/
├── customers/
│   └── {customerId}/
│       ├── id: string
│       ├── name: string
│       ├── isActive: boolean
│       └── createdAt: timestamp
│
├── roles/
│   └── {roleId}/
│       ├── id: string (auto-generated)
│       ├── name: RoleName ("Admin" | "Manager" | "Supervisor" | "Common User")
│       ├── permissions: Permission[]
│       ├── level: number (1=Admin, 2=Manager, 3=Supervisor, 4=Common User)
│       └── description?: string
│
├── users/
│   └── {userId}/
│       ├── userId: string (Firebase Auth UID)
│       ├── customerId: string ← Multi-tenant key
│       ├── email: string
│       ├── name: string
│       ├── roleIds: string[] ← References roles collection
│       ├── isActive: boolean
│       ├── createdAt: timestamp
│       └── updatedAt: timestamp
│
├── conversations/
│   └── {conversationId}/
│       ├── id: string (auto-generated)
│       ├── userId: string ← Owner
│       ├── customerId: string ← Multi-tenant key
│       ├── title: string
│       ├── isActive: boolean
│       ├── createdAt: timestamp
│       └── updatedAt: timestamp
│
└── messages/
    └── {messageId}/
        ├── id: string (auto-generated)
        ├── conversationId: string
        ├── userId: string
        ├── customerId: string ← Multi-tenant key
        ├── role: "user" | "ai"
        ├── content: string
        ├── timestamp: timestamp
        ├── statCards?: StatCard[]
        └── postContent?: string
```

### Entity Relationships

```
Customer (1) ──────┐
                   │
                   ├──> (N) Users
                   │
                   ├──> (N) Conversations
                   │
                   └──> (N) Messages

Role (1) ─────────> (N) Users (via roleIds[])

User (1) ──────────> (N) Conversations
                 └──> (N) Messages

Conversation (1) ──> (N) Messages
```

### Role Details

**Available Roles:**
- **Admin** (Level 1) - Full system access
  - Permissions: All (read, write, delete, manage_users, manage_customers, manage_conversations, view_analytics)
  
- **Manager** (Level 2) - Manage users and conversations
  - Permissions: read, write, delete, manage_users, manage_conversations, view_analytics
  
- **Supervisor** (Level 3) - Supervise conversations
  - Permissions: read, write, manage_conversations, view_analytics
  
- **Common User** (Level 4) - Basic access
  - Permissions: read, write

**Permission Types:**
- `read` - View conversations and messages
- `write` - Create conversations and messages
- `delete` - Delete conversations and messages
- `manage_users` - Create, update, delete users
- `manage_customers` - Manage customer accounts
- `manage_conversations` - Advanced conversation management
- `view_analytics` - Access analytics and reports

---

## 🔐 Multi-Tenant Architecture

### Design Pattern: Shared Database, Row-level Isolation

Every data record includes a `customerId` field that acts as a tenant discriminator.

### Data Isolation Rules

```typescript
// ALL queries MUST include customerId filter
// ✅ Correct
const conversations = await conversationRepository.getUserConversations(
  userId,
  customerId  // ← Required tenant filter
);

// ❌ Wrong - Missing tenant filter
const conversations = await conversationRepository.getAll(userId);
```

### Security Enforcement

**Application Layer:**
```typescript
// Repository ensures customerId in all queries
async getUserConversations(userId: string, customerId: string) {
  return await this.queryDocuments([
    { field: 'customerId', operator: '==', value: customerId }, // ← Enforced
    { field: 'userId', operator: '==', value: userId }
  ]);
}
```

**Firestore Rules:**
```javascript
// Security rules enforce tenant isolation
match /conversations/{conversationId} {
  allow read: if request.auth != null && 
                 belongsToCustomer(resource.data.customerId);
}

// Roles collection is globally readable (for permission checks)
match /roles/{roleId} {
  allow read: if request.auth != null;
  allow write: if hasAdminRole();
}

function belongsToCustomer(customerId) {
  return get(/databases/$(database)/documents/users/$(request.auth.uid))
    .data.customerId == customerId;
}

function hasAdminRole() {
  let user = get(/databases/$(database)/documents/users/$(request.auth.uid));
  let roles = user.data.roleIds;
  // Check if user has admin role (simplified check)
  return request.auth != null && roles.hasAny(['admin_role_id']);
}
```

---

## 📊 Data Flow Diagrams

### 1. User Sends Message Flow

```
[User Types Message]
        ↓
[MessageInput Component]
        ↓
[MessageService.sendMessage(conversationId, userId, customerId, content)]
        ↓
[MessageRepository.createMessage({
    conversationId,
    userId,
    customerId,  ← Tenant isolation
    role: 'user',
    content
})]
        ↓
[Firestore: messages collection]
        ↓
[ConversationRepository.updateConversation(id, { updatedAt })]
        ↓
[UI Re-renders with new message]
```

### 2. AI Response Flow

```
[User Message Created]
        ↓
[MessageService.requestAIResponse(conversationId, userId, customerId, userMessage)]
        ↓
[AIService.generateResponse(userMessage)]
        ↓
[Returns: { content, statCards?, postContent? }]
        ↓
[MessageRepository.createMessage({
    conversationId,
    userId,
    customerId,  ← Tenant isolation
    role: 'ai',
    content,
    statCards,
    postContent
})]
        ↓
[Firestore: messages collection]
        ↓
[UI Re-renders with AI response]
```

### 3. Conversation Creation Flow

```
[User Clicks "New Chat"]
        ↓
[ConversationService.createConversation(userId, customerId, title?)]
        ↓
[ConversationRepository.createConversation({
    userId,
    customerId,  ← Tenant isolation
    title: 'New Conversation',
    isActive: false
})]
        ↓
[ConversationService.setActiveConversation(id, userId, customerId)]
        ↓
[Repository: Deactivate other conversations for user]
        ↓
[Repository: Set new conversation as active]
        ↓
[Update sessionStorage with active conversation ID]
        ↓
[Navigate to new conversation]
```

### 4. Multi-Tenant Query Flow

```
[User Requests Conversations]
        ↓
[ConversationService.getUserConversations(userId, customerId)]
        ↓
[ConversationRepository.queryDocuments([
    { field: 'customerId', operator: '==', value: customerId },
    { field: 'userId', operator: '==', value: userId }
])]
        ↓
[Firestore Query (uses composite index)]
        ↓
[Security Rules Verify:
    - User is authenticated
    - User.customerId matches requested customerId
]
        ↓
[Return filtered conversations]
        ↓
[UI Renders conversation list]
```

---

## 🔍 Firestore Indexes

### Composite Indexes Required

The application uses 7 composite indexes for efficient multi-tenant queries:

#### 1. Conversations by User (Latest First)
```json
{
  "collectionGroup": "conversations",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "userId", "order": "ASCENDING" },
    { "fieldPath": "updatedAt", "order": "DESCENDING" }
  ]
}
```
**Used by:** `getUserConversations()` - Fetch user's conversations sorted by most recent

#### 2. Active Conversation Lookup
```json
{
  "collectionGroup": "conversations",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "userId", "order": "ASCENDING" },
    { "fieldPath": "isActive", "order": "ASCENDING" }
  ]
}
```
**Used by:** `getActiveConversation()` - Find user's currently active conversation

#### 3. Conversation Messages (Chronological)
```json
{
  "collectionGroup": "messages",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "conversationId", "order": "ASCENDING" },
    { "fieldPath": "timestamp", "order": "ASCENDING" }
  ]
}
```
**Used by:** `getConversationMessages()` - Fetch all messages in chronological order

#### 4. Conversation Messages by Role
```json
{
  "collectionGroup": "messages",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "conversationId", "order": "ASCENDING" },
    { "fieldPath": "role", "order": "ASCENDING" },
    { "fieldPath": "timestamp", "order": "ASCENDING" }
  ]
}
```
**Used by:** `getFirstUserMessage()` - Find first user message for title generation

#### 5. User Messages (Recent First)
```json
{
  "collectionGroup": "messages",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "userId", "order": "ASCENDING" },
    { "fieldPath": "timestamp", "order": "DESCENDING" }
  ]
}
```
**Used by:** Admin queries, user message history

#### 6. Users by Customer
```json
{
  "collectionGroup": "users",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "name", "order": "ASCENDING" }
  ]
}
```
**Used by:** Admin dashboard user list

#### 7. Active Users by Customer
```json
{
  "collectionGroup": "users",
  "fields": [
    { "fieldPath": "customerId", "order": "ASCENDING" },
    { "fieldPath": "isActive", "order": "ASCENDING" },
    { "fieldPath": "name", "order": "ASCENDING" }
  ]
}
```
**Used by:** Filter active/inactive users

---

## 🔒 Security Architecture

### Authentication Flow

```
[User Enters Credentials]
        ↓
[AuthService.login(email, password)]
        ↓
[Firebase Auth: signInWithEmailAndPassword()]
        ↓
[Get Firebase Auth User]
        ↓
[Fetch User Document from Firestore]
        ↓
[Extract: userId, customerId, roleIds]
        ↓
[Store in sessionStorage]
        ↓
[Redirect to /chat]
```

### Authorization Layers

**Layer 1: Client-side Route Protection**
```typescript
// ProtectedRoute component
if (!AuthService.isAuthenticated()) {
  return <Navigate to="/" />;
}
```

**Layer 2: Role-based Access Control**
```typescript
// Check user permissions via roles
const hasPermission = await RoleService.hasPermission(
  user.roleIds, 
  'manage_users'
);

// Admin-only routes
if (!await RoleService.isAdmin(user.roleIds)) {
  return <Navigate to="/unauthorized" />;
}
```

**Layer 3: Service Layer Validation**
```typescript
// All service methods require customerId
static async getMessages(conversationId: string, customerId: string) {
  // customerId is required parameter
}
```

**Layer 4: Repository Layer Enforcement**
```typescript
// All queries include customerId filter
async queryDocuments(filters: QueryFilter[]) {
  // filters always include customerId
}
```

**Layer 5: Firestore Security Rules**
```javascript
// Server-side enforcement (last line of defense)
match /messages/{messageId} {
  allow read: if belongsToCustomer(resource.data.customerId);
}
```

---

## 🔑 Role-Based Access Control (RBAC)

### Role Hierarchy

The system implements a hierarchical role-based access control system:

```
Level 1: Admin (Highest Authority)
         ↓
Level 2: Manager
         ↓
Level 3: Supervisor
         ↓
Level 4: Common User (Basic Access)
```

### Permission Model

**Permissions are additive** - Users with multiple roles inherit all permissions from all assigned roles.

```typescript
// User with multiple roles
user.roleIds = ['manager_id', 'supervisor_id'];

// Combined permissions: 
// read, write, delete, manage_users, manage_conversations, view_analytics
```

### Role Assignment Flow

```
[Admin Creates User]
        ↓
[Assign roleIds: ['role_id_1', 'role_id_2']]
        ↓
[User Document Created in Firestore]
        ↓
[On Login: Fetch user.roleIds]
        ↓
[RoleService.getRolesByIds(roleIds)]
        ↓
[Load all permissions for roles]
        ↓
[Store in UserSession]
        ↓
[Check permissions on each action]
```

### Permission Checking Examples

**Check Single Permission:**
```typescript
// Check if user can manage users
const canManageUsers = await RoleService.hasPermission(
  user.roleIds, 
  'manage_users'
);

if (canManageUsers) {
  // Show user management UI
}
```

**Check Multiple Permissions (ANY):**
```typescript
// User needs at least one of these permissions
const canAccessAdmin = await RoleService.hasAnyPermission(
  user.roleIds, 
  ['manage_users', 'manage_customers']
);
```

**Check Multiple Permissions (ALL):**
```typescript
// User needs all of these permissions
const canFullManage = await RoleService.hasAllPermissions(
  user.roleIds, 
  ['manage_users', 'delete', 'view_analytics']
);
```

**Check Admin Role:**
```typescript
// Quick admin check
const isAdmin = await RoleService.isAdmin(user.roleIds);
```

### Default Roles Configuration

The system comes with 4 predefined roles:

| Role | Level | Permissions | Use Case |
|------|-------|------------|----------|
| **Admin** | 1 | All 7 permissions | System administrators, full access |
| **Manager** | 2 | 6 permissions (exclude manage_customers) | Team leads, department managers |
| **Supervisor** | 3 | 4 permissions (read, write, manage_conversations, view_analytics) | Team supervisors, conversation oversight |
| **Common User** | 4 | 2 permissions (read, write) | End users, basic chat access |

### Role Management API

```typescript
// Create new role (Admin only)
await RoleService.createRole({
  name: 'Custom Role',
  level: 5,
  permissions: ['read', 'write', 'view_analytics'],
  description: 'Custom role description'
});

// Update role permissions (Admin only)
await RoleService.updateRole(roleId, {
  permissions: ['read', 'write', 'delete']
});

// Get all roles
const roles = await RoleService.getAllRoles();

// Check if role exists
const role = await RoleService.getRoleByName('Admin');
```

### Security Considerations

1. **Roles are global** - Not tenant-scoped (same roles across all customers)
2. **Permissions are checked server-side** - Never trust client-side checks alone
3. **Role changes require re-login** - UserSession must be refreshed
4. **Minimum role requirement** - Every user must have at least one role
5. **Delete protection** - Cannot delete roles that are assigned to users

---

## ⚡ Performance Optimizations

### Query Optimization

1. **Composite Indexes** - All multi-field queries use pre-built indexes
2. **Pagination** - `getRecentMessages(limit)` limits data transfer
3. **Sparse Queries** - Only fetch required fields when possible
4. **Active Conversation Caching** - sessionStorage reduces reads

### Data Denormalization

- **Conversation.updatedAt** - Stored on conversation (not recalculated)
- **Message Count** - Can be tracked separately for large conversations
- **Last Message Preview** - Could be denormalized for conversation list

### Performance Targets (Validated)

| Operation | Target | Actual |
|-----------|--------|--------|
| Conversation List | < 500ms | ~32ms |
| Message Fetch (100) | < 300ms | ~31ms |
| Message Send | < 100ms | ~2-4ms |
| Paginated Fetch | < 200ms | ~24ms |
| Active Conversation Lookup | < 100ms | ~10ms |

---

## 🧪 Testing Architecture

### Test Pyramid

```
        ╱╲
       ╱ E2E╲              Small # of tests
      ╱──────╲             Full user journeys
     ╱Integration╲         29 tests
    ╱────────────╲         Multi-step workflows
   ╱  Unit Tests  ╲        94 tests
  ╱────────────────╲       Repository + Service layer
 ╱                  ╲
```

### Testing Layers

**Unit Tests (94 tests)**
- Services: Mock repositories
- Repositories: Mock Firestore
- Components: Mock services

**Integration Tests (29 tests)**
- Firebase Emulators (local Firestore)
- Real multi-step workflows
- Performance benchmarks
- Multi-tenant isolation verification

**E2E Tests**
- Playwright browser automation
- Full application testing
- Real Firebase (or emulators)

---

## 📈 Scalability Considerations

### Current Scale

- **Users:** Hundreds per tenant
- **Conversations:** Thousands per user
- **Messages:** Millions total
- **Tenants:** Hundreds
- **Roles:** 4 default roles (extensible)

### Scaling Strategy

**Horizontal:**
- Firestore auto-scales reads/writes
- Multiple tenants share infrastructure
- No sharding needed at current scale

**Vertical:**
- Add Cloud Functions for complex operations
- Implement message archiving for old conversations
- Add caching layer (Redis) if needed

### Future Optimizations

1. **Message Aggregation** - Archive messages older than 6 months
2. **Conversation Folders** - Organize large conversation lists
3. **Search Index** - Algolia/Elasticsearch for full-text search
4. **CDN Caching** - Cache static conversation lists
5. **Real-time Sync** - Firestore real-time listeners for live updates

---

## 🔄 Migration Strategy

### Adding New Fields

```typescript
// Always add optional fields first
interface Message {
  // ... existing fields
  newField?: string; // ← Optional initially
}

// Later, backfill existing documents
// Then make required in new writes
```

### Schema Changes

1. Deploy code supporting both old/new schema
2. Run migration script to update documents
3. Monitor for old schema usage
4. Remove old schema support after verification

---

## 📊 Monitoring & Observability

### Key Metrics to Track

**Performance:**
- Query latency (p50, p95, p99)
- Write latency
- Error rates

**Usage:**
- Messages per tenant per day
- Active users per tenant
- Conversations per user

**Cost:**
- Firestore reads/writes
- Storage size per tenant
- Index storage

### Logging Strategy

```typescript
// Service layer logs
console.log('Creating conversation', { userId, customerId });

// Repository layer logs errors
console.error('Query failed', { error, query });

// Use structured logging in production
logger.info('conversation.created', { conversationId, userId, customerId });
```

---

## 🎯 Design Principles

1. **Multi-tenant First** - Every query includes customerId
2. **Fail Secure** - Multiple layers of authorization (auth + roles + tenant)
3. **Role-Based Access** - Granular permissions with hierarchical roles
4. **Test Everything** - 123 automated tests validate behavior
5. **Performance Matters** - Indexed queries, pagination, caching
6. **Simplicity** - Straightforward data model, no over-engineering

---

## 📚 Additional Resources

- [Firebase Firestore Documentation](https://firebase.google.com/docs/firestore)
- [Multi-tenancy in Firestore](https://firebase.google.com/docs/firestore/solutions/role-based-access)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Testing Guide](TESTING.md)
- [Integration Test Documentation](src/integration/README.md)
