import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    name: 'integration',
    globals: true,
    environment: 'node',
    include: ['src/integration/**/*.test.ts'],
    exclude: ['node_modules', 'tests/e2e/**'],
    setupFiles: ['./src/integration/setup.ts'],
    testTimeout: 30000, // Longer timeout for integration tests
    hookTimeout: 30000,
    teardownTimeout: 30000,
    pool: 'forks', // Use forks for better isolation
    poolOptions: {
      forks: {
        singleFork: true, // Run tests sequentially to avoid emulator conflicts
      },
    },
    env: {
      FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080',
      FIREBASE_AUTH_EMULATOR_HOST: 'http://127.0.0.1:9099',
      VITE_USE_EMULATOR: 'true',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
