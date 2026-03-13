# Integration Tests

Integration tests for the chat database functionality using Firebase emulators.

## Prerequisites

**Required:**
1. **Java JDK 11+** - Firebase emulators require Java
   - Download: https://adoptium.net/ (Recommended)
   - Or: https://www.oracle.com/java/technologies/downloads/
   - Verify installation: `java -version`
   
2. **Node.js 18+** installed
   
3. **Firebase tools** (already in devDependencies)

## Installation

If Java is not installed:

**Windows:**
```powershell
# Using Chocolatey
choco install temurin11

# Or download installer from https://adoptium.net/
# After install, restart your terminal
```

**Verify Java:**
```bash
java -version
# Should show: openjdk version "11.0.x" or higher
```

## Setup

1. **Start Firebase Emulators**:
   ```bash
   npm run emulator:start
   ```
   
   This starts:
   - Firestore emulator on port 8080
   - Auth emulator on port 9099
   - Emulator UI on port 4000

2. **Run Integration Tests** (in a separate terminal):
   ```bash
   npm run test:integration
   ```

## Test Files

### `chatFlow.test.ts`
Tests complete chat workflows:
- ✅ Creating conversations
- ✅ Sending and receiving messages
- ✅ Multi-tenant isolation
- ✅ Conversation management
- ✅ Error scenarios

**Test Suites:**
- Complete Chat Session (4 tests)
- ConversationService Integration (4 tests)
- MessageService Integration (4 tests)
- Error Scenarios (4 tests)

**Total: 16 integration tests**

### `chatPerformance.test.ts`
Tests performance and scalability:
- ✅ Load testing (50 conversations, 100 messages)
- ✅ Query performance
- ✅ Concurrent operations
- ✅ Pagination efficiency
- ✅ Stress tests

**Test Suites:**
- Conversation Load Tests (3 tests)
- Message Load Tests (4 tests)
- Multi-Conversation Performance (2 tests)
- Complex Query Performance (2 tests)
- Stress Tests (2 tests)

**Total: 13 performance tests**

## Running Tests

### Run All Integration Tests
```bash
npm run test:integration
```

### Run Specific Test File
```bash
npx vitest run --config vitest.integration.config.ts src/integration/chatFlow.test.ts
```

### Run All Tests (Unit + Integration)
```bash
npm run test:all
```

### Run with Watch Mode
```bash
npx vitest --config vitest.integration.config.ts
```

## Test Infrastructure

### Test Utilities
- `src/test-utils/firestoreHelpers.ts` - Test data generators
- `src/test-utils/emulatorHelpers.ts` - Emulator connection helpers
- `src/integration/setup.ts` - Global test setup/teardown

### Configuration
- `firebase.json` - Firebase emulator configuration
- `vitest.integration.config.ts` - Integration test configuration
- `firestore.rules` - Security rules for testing

## Performance Targets

Based on the performance tests, we expect:
- Conversation list load: < 500ms
- Message fetch: < 300ms
- Message send: < 100ms per message
- Multiple conversation creation: < 100ms per conversation
- Query with pagination: < 200ms

## Troubleshooting

### Emulator Not Starting
```bash
# Check if ports are in use
netstat -ano | findstr :8080
netstat -ano | findstr :9099

# Kill processes if needed
taskkill /PID <pid> /F

# Restart emulator
npm run emulator:start
```

### Tests Timing Out
- Ensure emulator is running before tests
- Check `testTimeout` in `vitest.integration.config.ts` (default: 30s)
- Verify network connectivity to localhost

### Data Not Cleaning Up
- Tests use `beforeEach` to clean up data
- Check `src/test-utils/emulatorHelpers.ts` cleanupTestData function
- Manually clear emulator data: restart emulator

## Multi-Tenant Testing

All integration tests verify multi-tenant isolation:
- Each test creates separate customers
- Data is verified to be tenant-scoped
- Cross-tenant access attempts are tested

## CI/CD Integration

To run integration tests in CI/CD:

```yaml
# Example GitHub Actions
steps:
  - uses: actions/checkout@v3
  - uses: actions/setup-node@v3
  - run: npm install
  - run: npm run emulator:start &
  - run: sleep 10 # Wait for emulator
  - run: npm run test:integration
```

## Next Steps

After integration tests pass:
- ✅ Deploy Firestore indexes (Phase 5)
- ✅ Deploy security rules
- ✅ Run performance tests in staging
- ✅ Monitor real-world performance
