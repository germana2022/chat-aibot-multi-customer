# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev                    # Start Vite dev server (port 5173)
npm run emulator:start         # Start Firebase emulators (Firestore:8080, Auth:9099, UI:4000)
npm run emulator:start:test    # Start emulators with seeded data
npm run seed-db                # Seed Firebase with test data

# Build
npm run build                  # TypeScript compile + Vite bundle → dist/

# Tests
npm run test:unit              # Unit tests (mocked Firebase)
npm run test:integration       # Integration tests (requires emulators running)
npm run test:all               # Unit + integration
npm run test:coverage          # Coverage report
npm run test:e2e               # Playwright E2E tests
npm run test:e2e:ui            # Playwright UI mode
```

To run a single test file: `npx vitest run src/path/to/file.test.ts`

## Architecture

**Stack:** Preact + TypeScript + Vite, Firebase Auth + Firestore

**Layered architecture:**
```
Pages/Components → Services → Repositories → Firestore
```

- `src/pages/` — Routed page components (Chat, Login, Admin)
- `src/components/` — Reusable UI components
- `src/services/` — Business logic (`authService`, `conversationService`, `messageService`, `aiService`, `userService`, `roleService`, `customerService`)
- `src/data/firestore/` — Repository layer; `base.repository.ts` is the generic base class
- `src/contexts/AuthContext.tsx` — Global auth state (user session, login/logout)
- `src/config/firebase.config.ts` — Firebase SDK init with emulator detection

**Routing** (`src/app.tsx`): `/` → Login, `/chat` → Chat, `/admin/users` → Admin dashboard

## Multi-Tenant Model

Every entity (`conversations`, `messages`, `users`) carries a `customerId` field. All service and repository queries **must** include `customerId` to enforce tenant isolation. Firestore security rules provide server-side enforcement as a final layer.

## Testing Setup

- **Unit tests** use `vitest.config.ts` with mocked Firebase repositories (no emulators needed)
- **Integration tests** use `vitest.integration.config.ts` and require emulators running (`npm run emulator:start`)
- **E2E tests** use Playwright (`playwright.config.ts`)
- Test utilities/factories live in `src/test/`

Default test users (available after seeding):
- `admin@company.com` / `admin123` — ADMIN
- `john.doe@company.com` / `john123` — EDITOR
- `jane.smith@company.com` / `jane123` — VIEWER

## Environment Variables

Firebase config is in `src/config/firebase.config.ts`. For emulator-based local dev, set `VITE_USE_EMULATOR=true`. Full variable list in `.env.example`.
