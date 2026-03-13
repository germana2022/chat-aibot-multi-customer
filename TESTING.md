# Testing Guide

This project uses **Vitest** for unit/component tests and **Playwright** for E2E tests.

---

## 📦 What's Included

### Unit & Component Testing
- **Vitest** - Fast unit test runner built for Vite
- **@testing-library/preact** - Component testing utilities
- **@testing-library/jest-dom** - Custom matchers for DOM assertions
- **happy-dom** - Lightweight DOM implementation

### Integration Testing
- **Firebase Emulators** - Local Firestore and Auth emulators
- **Vitest** - Integration test runner with custom config
- **Java 21+** - Required for Firebase emulators

### E2E Testing
- **Playwright** - End-to-end testing framework
- **Chromium** - Browser engine for testing

---

## 🚀 Running Tests

### Unit & Component Tests

```bash
# Run tests in watch mode (recommended for development)
npm test

# Run tests once
npm run test:run

# Run unit tests only (excludes integration tests)
npm run test:unit

# Run tests with UI dashboard
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

### Integration Tests

**Prerequisites:** Java 21+ and Firebase emulators

```bash
# Start Firebase emulators (in separate terminal)
npm run emulator:start

# Run integration tests
npm run test:integration

# Run all tests (unit + integration)
npm run test:all
```

> **Note:** See [src/integration/README.md](src/integration/README.md) for detailed setup instructions and troubleshooting.

### E2E Tests

```bash
# Run E2E tests
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui

# Run E2E tests in debug mode
npm run test:e2e:debug
```

---

## 📁 Test Structure

```
src/
  services/
    authService.ts
    authService.test.ts          ← Unit test
  pages/
    Login/
      LoginPage.tsx
      LoginPage.test.tsx          ← Component test
  test/
    setup.ts                      ← Test configuration
    
tests/
  e2e/
    login.spec.ts                 ← E2E test
```

---

## 📝 Test Examples

### Unit Test Example
```typescript
// authService.test.ts
import { describe, it, expect } from 'vitest';
import { AuthService } from './authService';

describe('AuthService', () => {
  it('should login with valid credentials', async () => {
    const response = await AuthService.login('admin@company.com', 'admin123');
    expect(response.success).toBe(true);
  });
});
```

### Component Test Example
```typescript
// LoginPage.test.tsx
import { render, screen, fireEvent } from '@testing-library/preact';
import { LoginPage } from './LoginPage';

it('should render login form', () => {
  render(<LoginPage />);
  expect(screen.getByText('Welcome back')).toBeInTheDocument();
});
```

### E2E Test Example
```typescript
// login.spec.ts
import { test, expect } from '@playwright/test';

test('should login successfully', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').fill('admin@company.com');
  await page.getByLabel('Password').fill('admin123');
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page).toHaveURL('/chat');
});
```

---

## 🧪 Test Coverage

### Current Test Coverage Stats

- **Unit Tests:** 94 tests (100% passing)
  - Repository layer: 53 tests
  - Service layer: 41 tests
- **Integration Tests:** 29 tests (100% passing)
  - Chat flow: 16 tests
  - Performance: 13 tests
- **Total:** 123 automated tests

### Unit Tests Coverage

#### Repositories (Firestore)
- ✅ ConversationRepository (26 tests)
  - Create, read, update, delete operations
  - Multi-tenant isolation
  - Active conversation management
- ✅ MessageRepository (27 tests)
  - Message CRUD operations
  - Conversation message fetching
  - Pagination and filtering
  - Multi-tenant security

#### Services
- ✅ AuthService
  - Login with valid/invalid credentials
  - Logout functionality
  - Session management
- ✅ ConversationService (21 tests)
  - Conversation lifecycle
  - Title generation
  - Active conversation handling
- ✅ MessageService (20 tests)
  - User message sending
  - AI response generation
  - Message retrieval

#### Component Tests
- ✅ LoginPage (9 tests)
  - Form rendering and validation
  - User interactions
  - Error handling
  - Navigation

### Integration Tests Coverage

#### Chat Flow (16 tests)
- ✅ Complete chat sessions
- ✅ Multiple conversations per user
- ✅ Multi-tenant isolation
- ✅ Concurrent message sending
- ✅ ConversationService integration
- ✅ MessageService integration
- ✅ Error scenarios

#### Performance Tests (13 tests)
- ✅ Load testing (50 conversations, 100 messages)
- ✅ Query performance
- ✅ Pagination efficiency
- ✅ Concurrent operations
- ✅ Stress testing

### E2E Tests
- ✅ Complete login workflow
- ✅ Invalid credentials handling
- ✅ Protected route access
- ✅ Multiple user accounts
- ✅ Session persistence

---

## 🎯 Writing New Tests

### When to Write Unit Tests
- Services (`authService.ts`, `conversationService.ts`)
- Repositories (Firestore operations)
- Utilities and helpers
- Data validation functions
- Pure functions

### When to Write Integration Tests
- Multi-step workflows (create conversation → send message)
- Database operations with Firebase emulators
- Service layer integration
- Multi-tenant isolation verification
- Performance benchmarks

### When to Write Component Tests
- UI components
- User interactions
- Form handling
- Conditional rendering

### When to Write E2E Tests
- Complete user workflows
- Cross-page navigation
- Authentication flows
- Critical user paths

---

## 📊 Test Commands Quick Reference

| Command | Description |
|---------|-------------|
| `npm test` | Run unit/component tests (watch mode) |
| `npm run test:run` | Run tests once |
| `npm run test:unit` | Run unit tests only (excludes integration) |
| `npm run test:ui` | Open Vitest UI dashboard |
| `npm run test:coverage` | Generate coverage report |
| `npm run emulator:start` | Start Firebase emulators (Firestore + Auth) |
| `npm run test:integration` | Run integration tests (requires emulators) |
| `npm run test:all` | Run all tests (unit + integration) |
| `npm run test:e2e` | Run all E2E tests |
| `npm run test:e2e:ui` | Run E2E tests in UI mode |
| `npm run test:e2e:debug` | Debug E2E tests step-by-step |

---

## 🔧 Test Configuration

### Vitest Config (Unit Tests)
- Located at: `vitest.config.ts`
- Environment: `happy-dom`
- Setup files: `src/test/setup.ts`
- Excludes: `src/integration/**` (integration tests)

### Vitest Config (Integration Tests)
- Located at: `vitest.integration.config.ts`
- Environment: `node`
- Setup files: `src/integration/setup.ts`
- Requires: Firebase emulators running
- Env vars: `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`

### Firebase Emulator Config
- Located at: `firebase.json`
- Firestore: `localhost:8080`
- Auth: `localhost:9099`
- UI: `localhost:4000`
- Rules: `firestore.rules` (production), `firestore.rules.test` (testing)

### Playwright Config
- Located at: `playwright.config.ts`
- Base URL: `http://localhost:5173`
- Browsers: Chromium

---

## 🐛 Debugging Tests

### Debugging Unit/Component Tests
1. Add `debugger` statement in your test
2. Run: `npm test`
3. Use VS Code debugger or browser DevTools

### Debugging Integration Tests
1. **Check Emulator Status:**
   ```bash
   # Verify emulators are running
   curl http://localhost:8080
   ```

2. **View Emulator UI:**
   - Open: `http://localhost:4000`
   - Check Firestore data
   - View Auth users

3. **Common Issues:**
   - **Port already in use:** Kill processes on ports 8080, 9099, 4000
   - **Tests timeout:** Increase timeout in test file or config
   - **Permission denied:** Check `firestore.rules.test` has open permissions
   - **Java not found:** Ensure Java 21+ is installed (`java -version`)

4. **Detailed Logs:**
   ```bash
   # Run tests with verbose output
   npx vitest run --config vitest.integration.config.ts --reporter=verbose
   ```

> **See:** [src/integration/README.md](src/integration/README.md) for complete troubleshooting guide

### Debugging E2E Tests
1. Run: `npm run test:e2e:debug`
2. Playwright Inspector will open
3. Step through test execution

---

## 📚 Resources

### Testing Frameworks
- [Vitest Documentation](https://vitest.dev/)
- [Testing Library - Preact](https://testing-library.com/docs/preact-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/)

### Firebase Testing
- [Firebase Emulator Suite](https://firebase.google.com/docs/emulator-suite)
- [Firestore Emulator](https://firebase.google.com/docs/emulator-suite/connect_firestore)
- [Integration Test Guide](src/integration/README.md) (detailed setup)

---

## 🎉 Test Accounts

Use these accounts for testing:

| Email | Password | Name |
|-------|----------|------|
| `admin@company.com` | `admin123` | Admin User |
| `john.doe@company.com` | `john123` | John Doe |
| `jane.smith@company.com` | `jane123` | Jane Smith |
