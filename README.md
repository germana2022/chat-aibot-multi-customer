# Chat Bot Application

A modern, multi-tenant chat application built with Preact, TypeScript, and Firebase Firestore.

## 🚀 Features

### Chat System
- **Real-time Conversations** - Create and manage multiple chat conversations
- **AI Integration** - Mock AI responses with stat cards and rich content
- **Multi-tenant Architecture** - Complete data isolation by customer ID
- **Conversation Management** - Auto-generated titles, active conversation tracking
- **Message History** - Full conversation history with pagination

### Authentication
- **Email/Password Login** - Secure authentication with Firebase Auth
- **Session Management** - Persistent login with remember me option
- **Protected Routes** - Automatic redirection based on auth state

### Admin Features
- **User Management** - Admin dashboard for user CRUD operations
- **Role-based Access** - ADMIN, EDITOR, VIEWER roles
- **Customer Management** - Multi-tenant customer administration

## 🛠️ Tech Stack

**Frontend:**
- **Preact** - Fast 3KB React alternative
- **TypeScript** - Type-safe development
- **Vite** - Lightning-fast build tool
- **CSS Modules** - Scoped component styling

**Backend:**
- **Firebase Firestore** - NoSQL cloud database
- **Firebase Auth** - Authentication service
- **Multi-tenant Data Model** - Customer-scoped data isolation

**Testing:**
- **Vitest** - Unit and integration testing
- **Playwright** - End-to-end testing
- **Firebase Emulators** - Local testing environment
- **123 Automated Tests** - Comprehensive test coverage

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- Java 21+ (for Firebase emulators)
- Firebase account

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chat-bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Create a Firebase project at https://console.firebase.google.com
   - Enable Firestore and Authentication
   - Copy your Firebase config to `src/config/firebase.config.ts`

4. **Set up environment variables** (optional)
   ```bash
   # Create .env file if needed
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
   # ... other Firebase config
   ```

5. **Deploy Firestore indexes and rules**
   ```bash
   npm run firebase:deploy
   ```

## 🚀 Development

### Start Development Server
```bash
npm run dev
```
Open http://localhost:5173

### Start Firebase Emulators (for testing)
```bash
npm run emulator:start
```
Emulator UI: http://localhost:4000

## 🧪 Testing

### Run All Tests
```bash
npm run test:all
```

### Unit Tests Only
```bash
npm run test:unit
```

### Integration Tests (requires emulators)
```bash
# Terminal 1: Start emulators
npm run emulator:start

# Terminal 2: Run integration tests
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

### Test Coverage
- **94 Unit Tests** - Services, repositories, components
- **29 Integration Tests** - Complete workflows, performance
- **E2E Tests** - Full user journeys

See [TESTING.md](TESTING.md) for detailed testing guide.

## 📁 Project Structure

```
chat-bot/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── ChatHeader/
│   │   ├── MessageArea/
│   │   ├── MessageInput/
│   │   └── Sidebar/
│   ├── pages/            # Page components
│   │   ├── Chat/         # Main chat interface
│   │   └── Login/        # Authentication
│   ├── services/         # Business logic layer
│   │   ├── authService.ts
│   │   ├── conversationService.ts
│   │   ├── messageService.ts
│   │   └── aiService.ts
│   ├── data/
│   │   └── firestore/    # Firestore repository layer
│   │       ├── conversation.repository.ts
│   │       ├── message.repository.ts
│   │       └── user.repository.ts
│   ├── types/            # TypeScript definitions
│   │   └── chat.types.ts
│   ├── config/           # Configuration
│   │   └── firebase.config.ts
│   ├── integration/      # Integration tests
│   │   ├── chatFlow.test.ts
│   │   └── chatPerformance.test.ts
│   └── test/             # Test utilities
├── public/               # Static assets
├── tests/
│   └── e2e/             # Playwright E2E tests
├── firebase.json         # Firebase emulator config
├── firestore.rules       # Firestore security rules
├── firestore.indexes.json # Firestore composite indexes
└── package.json
```

## 🗄️ Database Schema

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed database schema and architecture.

### Collections

**conversations**
- Multi-tenant by `customerId`
- Filtered by `userId`
- Auto-generated titles from first message

**messages**
- Linked to conversations
- Role-based (user/ai)
- Supports rich content (statCards, postContent)

**users**
- Multi-tenant customer association
- Role-based permissions

**customers**
- Tenant isolation root

## 🔐 Security

- **Firestore Security Rules** - Row-level security
- **Multi-tenant Isolation** - All queries filtered by customerId
- **Authentication Required** - Protected routes and data access
- **Role-based Access** - ADMIN, EDITOR, VIEWER permissions

## 📊 Performance

Validated performance targets:
- Conversation list: < 500ms
- Message fetch: < 300ms
- Message send: < 100ms
- Load test: 50 conversations + 100 messages

## 🚢 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Firebase Hosting
```bash
firebase deploy
```

### Deploy Database Rules & Indexes
```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## 👥 Default Users

For testing/development:

| Email | Password | Role | Customer |
|-------|----------|------|----------|
| admin@company.com | admin123 | ADMIN | Company A |
| john.doe@company.com | john123 | EDITOR | Company A |
| jane.smith@company.com | jane123 | VIEWER | Company A |

## 📝 Documentation

- [TESTING.md](TESTING.md) - Complete testing guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - Database schema and architecture
- [ADMIN_PLAN.md](ADMIN_PLAN.md) - Admin UI implementation plan
- [CHAT_DATABASE_PLAN.md](CHAT_DATABASE_PLAN.md) - Database implementation plan
- [src/integration/README.md](src/integration/README.md) - Integration testing guide

## 🤝 Contributing

1. Create a feature branch
2. Write tests for new functionality
3. Ensure all tests pass (`npm run test:all`)
4. Submit a pull request

## 📄 License

[Your License Here]

## 🆘 Support

For issues and questions:
- Check documentation in `/docs`
- Review [TESTING.md](TESTING.md) for test failures
- See [src/integration/README.md](src/integration/README.md) for emulator issues

---

For Fake email server
docker run -d -p 1025:1025 -p 8025:8025 mailhog/mailhog

Built with ❤️ using Preact, TypeScript, and Firebase
