# Chat Page Implementation Plan

## 📋 Overview
Implement a complete chat system with conversations, messages, fake AI responses, logout functionality, and comprehensive testing.

---

## 🏗️ Architecture

```
Data Layer → Service Layer → Components → UI
```

### Layered Architecture:
- **Data Layer**: Type definitions, data structures, storage management
- **Service Layer**: Business logic, conversation management, message handling
- **Component Layer**: UI components with state management
- **Fake AI Service**: Random response generator

---

## 📁 File Structure

```
src/
  types/
    chat.types.ts                    # NEW - Type definitions
  
  data/
    conversations.ts                 # NEW - Conversation data storage
    aiResponses.ts                   # NEW - Fake AI responses array
    conversations.test.ts            # NEW - Data layer tests
  
  services/
    conversationService.ts           # NEW - Conversation CRUD
    messageService.ts                # NEW - Message handling
    aiService.ts                     # NEW - Fake AI response service
    conversationService.test.ts      # NEW - Service unit tests
    messageService.test.ts           # NEW - Service unit tests
    aiService.test.ts                # NEW - AI service tests
  
  pages/
    Chat/
      ChatPage.tsx                   # UPDATE - Add state management
      ChatPage.test.tsx              # NEW - Integration tests
  
  components/
    Sidebar/
      Sidebar.tsx                    # UPDATE - Add logout, conversation mgmt
      Sidebar.test.tsx               # NEW - Component tests
    
    ChatHeader/
      ChatHeader.tsx                 # UPDATE - Add logout button
      ChatHeader.test.tsx            # NEW - Component tests
    
    MessageArea/
      MessageArea.tsx                # UPDATE - Connect to service layer
      MessageArea.test.tsx           # NEW - Component tests
    
    MessageInput/
      MessageInput.tsx               # UPDATE - Handle message sending
      MessageInput.test.tsx          # NEW - Component tests

tests/
  e2e/
    chat-flow.spec.ts                # NEW - E2E chat tests
    logout.spec.ts                   # NEW - E2E logout tests
```

---

## 📊 Phase 1: Data Layer (Tables/Storage)

### 1.1 Type Definitions (`src/types/chat.types.ts`)

```typescript
// Core types
export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  statCards?: StatCard[];
  postContent?: string;
}

export interface Conversation {
  id: string;
  userId: number;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface StatCard {
  label: string;
  value: string;
}

export interface ConversationWithMessages {
  conversation: Conversation;
  messages: Message[];
}
```

### 1.2 Conversation Storage (`src/data/conversations.ts`)

```typescript
// In-memory storage (simulates database tables)
export class ConversationStore {
  private conversations: Map<string, Conversation>
  private messages: Map<string, Message[]>
  
  // CRUD operations
  - createConversation(userId, title)
  - getConversation(id)
  - getUserConversations(userId)
  - updateConversation(id, data)
  - deleteConversation(id)
  
  - addMessage(conversationId, message)
  - getMessages(conversationId)
  - deleteMessage(messageId)
}
```

### 1.3 AI Responses Data (`src/data/aiResponses.ts`)

```typescript
// Array of pre-defined AI responses
export const AI_RESPONSES = [
  "That's a great question! Let me help you with that...",
  "Based on your request, here's what I found...",
  "I understand. Here's my analysis...",
  // ... 20-30 varied responses
];
```

**Tests**: `conversations.test.ts`
- ✓ Create/read/update/delete conversations
- ✓ Add/retrieve messages
- ✓ Handle multiple users
- ✓ Data integrity

---

## 🔧 Phase 2: Service Layer

### 2.1 Conversation Service (`src/services/conversationService.ts`)

```typescript
export class ConversationService {
  // Business logic layer
  
  static async createNewConversation(userId: number, title?: string): Promise<Conversation>
  static async getConversation(id: string): Promise<ConversationWithMessages | null>
  static async getAllUserConversations(userId: number): Promise<Conversation[]>
  static async updateConversationTitle(id: string, title: string): Promise<void>
  static async deleteConversation(id: string): Promise<void>
  static async setActiveConversation(id: string): Promise<void>
  static getActiveConversation(): Conversation | null
}
```

**Features**:
- Automatic title generation from first message
- Active conversation tracking
- Session storage integration
- Validation and error handling

### 2.2 Message Service (`src/services/messageService.ts`)

```typescript
export class MessageService {
  static async sendMessage(conversationId: string, content: string): Promise<Message>
  static async getMessages(conversationId: string): Promise<Message[]>
  static async deleteMessage(messageId: string): Promise<void>
  static async addAIResponse(conversationId: string, content: string): Promise<Message>
}
```

**Features**:
- Message creation with timestamps
- Message retrieval with ordering
- Integration with AI service

### 2.3 AI Service (`src/services/aiService.ts`)

```typescript
export class AIService {
  static async generateResponse(userMessage: string): Promise<string>
  static async generateResponseWithDelay(): Promise<string>
  
  // Simulates AI processing
  // Returns random response from AI_RESPONSES array
  // Adds realistic delay (500-1500ms)
}
```

**Features**:
- Random response selection
- Simulated processing delay
- Optional stat cards generation
- Context-aware responses (basic keyword matching)

**Tests**: `conversationService.test.ts`, `messageService.test.ts`, `aiService.test.ts`
- ✓ Create conversation flow
- ✓ Message sending/receiving
- ✓ AI response generation
- ✓ Error handling
- ✓ Data persistence

---

## 🎨 Phase 3: Component Updates

### 3.1 ChatPage (`src/pages/Chat/ChatPage.tsx`)

**Updates**:
- Add state management for current conversation
- Load messages on mount
- Handle conversation switching
- Pass callbacks to child components

```typescript
const [currentConversation, setCurrentConversation] = useState<Conversation | null>()
const [messages, setMessages] = useState<Message[]>([])
const [isLoadingResponse, setIsLoadingResponse] = useState(false)

const handleSendMessage = async (content: string) => {
  // 1. Add user message
  // 2. Trigger AI response
  // 3. Update UI
}

const handleNewConversation = async () => {
  // Create new conversation
  // Set as active
}

const handleLogout = () => {
  // Clear session
  // Navigate to login
}
```

### 3.2 Sidebar (`src/components/Sidebar/Sidebar.tsx`)

**Updates**:
- Display user conversations from service
- Add "New Chat" functionality
- Add logout button
- Highlight active conversation
- Delete conversation option

```typescript
// New features:
- onClick for conversation switching
- onNewChat callback
- onLogout callback
- Show user info from AuthService
```

### 3.3 ChatHeader (`src/components/ChatHeader/ChatHeader.tsx`)

**Updates**:
- Display current conversation title
- Add logout button/menu
- Show user dropdown menu

### 3.4 MessageArea (`src/components/MessageArea/MessageArea.tsx`)

**Updates**:
- Receive messages via props
- Auto-scroll on new messages
- Show loading indicator for AI response
- Display timestamps

### 3.5 MessageInput (`src/components/MessageInput/MessageInput.tsx`)

**Updates**:
- Connect to onSendMessage callback
- Disable during AI response
- Clear input after send
- Handle Enter key

---

## 🚪 Phase 4: Logout Implementation

### 4.1 Update AuthService

```typescript
// Already exists, but verify:
static logout(): void {
  sessionStorage.removeItem('currentUser')
  // Clear conversation data
  ConversationStore.clearUserData()
}
```

### 4.2 Add Logout UI

**Sidebar Footer**:
```typescript
<div class={styles.userSection}>
  <div class={styles.userInfo}>
    <span>{user.name}</span>
  </div>
  <button onClick={handleLogout}>
    <LogoutIcon /> Logout
  </button>
</div>
```

**ChatHeader Menu**:
```typescript
<DropdownMenu>
  <MenuItem onClick={handleLogout}>Logout</MenuItem>
</DropdownMenu>
```

### 4.3 Navigation

- On logout → clear session → route('/')
- Protected route already implemented ✓

---

## 🧪 Phase 5: Testing

### 5.1 Unit Tests

**Data Layer** (`conversations.test.ts`):
```typescript
describe('ConversationStore', () => {
  it('should create conversation')
  it('should retrieve conversations by user')
  it('should add messages to conversation')
  it('should delete conversation')
})
```

**Service Layer** (`conversationService.test.ts`, etc.):
```typescript
describe('ConversationService', () => {
  it('should create new conversation')
  it('should generate title from first message')
  it('should set active conversation')
  it('should get user conversations')
})

describe('MessageService', () => {
  it('should send user message')
  it('should trigger AI response')
  it('should retrieve messages in order')
})

describe('AIService', () => {
  it('should generate random response')
  it('should simulate processing delay')
  it('should not repeat last response')
})
```

### 5.2 Component Tests

**ChatPage** (`ChatPage.test.tsx`):
```typescript
describe('ChatPage Integration', () => {
  it('should load existing conversation')
  it('should send message and receive AI response')
  it('should create new conversation')
  it('should switch between conversations')
  it('should handle logout')
})
```

**Sidebar** (`Sidebar.test.tsx`):
```typescript
describe('Sidebar', () => {
  it('should display user conversations')
  it('should highlight active conversation')
  it('should create new conversation on button click')
  it('should call logout callback')
})
```

**MessageArea** (`MessageArea.test.tsx`):
```typescript
describe('MessageArea', () => {
  it('should render messages')
  it('should auto-scroll to bottom')
  it('should show loading indicator')
})
```

**MessageInput** (`MessageInput.test.tsx`):
```typescript
describe('MessageInput', () => {
  it('should send message on button click')
  it('should send message on Enter key')
  it('should clear input after send')
  it('should disable during AI response')
})
```

### 5.3 Integration Tests

**Chat Flow** (`tests/integration/chat-flow.test.ts`):
```typescript
describe('Chat Flow Integration', () => {
  it('should complete full conversation flow')
  it('should handle multiple conversations')
  it('should persist data across sessions')
})
```

### 5.4 E2E Tests

**Chat E2E** (`tests/e2e/chat-flow.spec.ts`):
```typescript
describe('Chat Functionality', () => {
  it('should create new conversation and send messages')
  it('should receive AI responses')
  it('should switch between conversations')
  it('should maintain conversation history')
})
```

**Logout E2E** (`tests/e2e/logout.spec.ts`):
```typescript
describe('Logout Flow', () => {
  it('should logout from sidebar')
  it('should logout from header menu')
  it('should clear session data')
  it('should redirect to login page')
  it('should prevent access to /chat after logout')
})
```

---

## 📝 Implementation Order

### Sprint 1: Foundation (Data + Service Layer)
1. ✓ Create type definitions
2. ✓ Implement ConversationStore
3. ✓ Create AI responses data
4. ✓ Implement ConversationService
5. ✓ Implement MessageService
6. ✓ Implement AIService
7. ✓ Write unit tests for all services

**Estimated**: 3-4 hours

### Sprint 2: Components
1. ✓ Update ChatPage with state management
2. ✓ Update MessageInput with send functionality
3. ✓ Update MessageArea to display from state
4. ✓ Update Sidebar with conversations list
5. ✓ Add component tests

**Estimated**: 2-3 hours

### Sprint 3: Logout & Polish
1. ✓ Add logout button to Sidebar
2. ✓ Add logout to ChatHeader
3. ✓ Test logout flow
4. ✓ Add final integration tests
5. ✓ Add E2E tests

**Estimated**: 1-2 hours

---

## 🎯 Acceptance Criteria

### Functionality
- ✅ User can create new conversations
- ✅ User can send messages
- ✅ AI responds with random messages (500ms+ delay)
- ✅ Conversation history persists in session
- ✅ User can switch between conversations
- ✅ User can logout from multiple locations
- ✅ Session cleared on logout
- ✅ Redirect to login after logout

### Code Quality
- ✅ All services follow single responsibility principle
- ✅ Type safety throughout (TypeScript)
- ✅ Proper error handling
- ✅ Clean separation of concerns

### Testing
- ✅ 90%+ test coverage
- ✅ All unit tests pass
- ✅ All integration tests pass
- ✅ All E2E tests pass

---

## 🔄 Data Flow Example

```
User Types Message
    ↓
MessageInput.handleSend()
    ↓
ChatPage.handleSendMessage()
    ↓
MessageService.sendMessage()
    → ConversationStore.addMessage()
    → Update UI (optimistic)
    ↓
MessageService.requestAIResponse()
    ↓
AIService.generateResponse()
    → Random delay (500-1500ms)
    → Select random response
    ↓
MessageService.addAIResponse()
    → ConversationStore.addMessage()
    → Update UI
```

---

## 📦 Deliverables

### Code Files
- 8 new service/data files
- 4 updated components
- 12+ test files

### Documentation
- Inline code documentation
- README updates
- API documentation

### Tests
- 40+ unit tests
- 10+ component tests
- 8+ E2E tests

---

## 🚀 Next Steps

Ready to implement? I can start with:

**Option A**: Full implementation (all phases)
**Option B**: Phase-by-phase (start with Phase 1)
**Option C**: Specific feature first (e.g., just message sending)

Which approach would you prefer?
