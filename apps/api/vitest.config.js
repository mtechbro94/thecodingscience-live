import { defineConfig } from 'vitest/config';

const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://tcs:tcs@localhost:5432/tcs_test';

export default defineConfig({
  test: {
    globalSetup: ['./test/global-setup.js'],
    fileParallelism: false,
    testTimeout: 15_000,
    env: { NODE_ENV: 'test', TEST_DATABASE_URL },
  },
});
