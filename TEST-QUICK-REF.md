# Quick Test Reference

## 🚀 Commands

```bash
# Unit & Component Tests
npm test              # Watch mode (development)
npm run test:run      # Run once
npm run test:ui       # Interactive UI
npm run test:coverage # With coverage

# E2E Tests
npm run test:e2e         # Run E2E tests
npm run test:e2e:ui      # Interactive UI mode
npm run test:e2e:debug   # Debug mode
```

## ✅ Test Summary

### ✓ 3 Test Files
- `users.test.ts` - Data validation (3 tests)
- `authService.test.ts` - Authentication service (12 tests)
- `LoginPage.test.tsx` - Login component (9 tests)

### ✓ 24 Tests Passing
- User data validation
- Login/logout functionality
- Session management
- Form interactions
- Error handling
- Loading states
- Navigation

## 📁 File Structure

```
src/
  data/
    users.ts                    # Mock user data
    users.test.ts              # ✓ Data validation tests
  services/
    authService.ts             # Auth service
    authService.test.ts        # ✓ Service tests
  pages/
    Login/
      LoginPage.tsx            # Login component
      LoginPage.test.tsx       # ✓ Component tests
  test/
    setup.ts                   # Test configuration

tests/
  e2e/
    login.spec.ts              # E2E tests (run with Playwright)
```

## 🧪 Test Accounts

```
admin@company.com / admin123
john.doe@company.com / john123
jane.smith@company.com / jane123
```

## 📖 Full Documentation

See `TESTING.md` for complete testing guide.
