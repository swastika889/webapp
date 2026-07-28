const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

/** @type {import('jest').Config} */
const customJestConfig = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/__tests__/setup.ts'],
  testMatch: ['<rootDir>/__tests__/**/*.test.ts'],
  testTimeout: 20000,
  maxWorkers: 1,
  // next/jest resolves the `@/*` tsconfig path alias inside compiled code via its
  // SWC transform, but jest.mock('@/...') is resolved directly by Jest's own
  // resolver (bypassing that transform), so the alias needs to be mapped here too.
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};

module.exports = createJestConfig(customJestConfig);
