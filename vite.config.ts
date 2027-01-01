import { defineConfig } from 'vitest/config';

export default defineConfig({
  server: { host: '127.0.0.1' },
  // e2e/*.pw.ts are Playwright tests (npm run test:browser); vitest picks up *.test.ts only.
  test: { include: ['src/**/*.test.ts', 'tools/**/*.test.ts', 'oracle/**/*.test.ts', 'e2e/**/*.test.ts'] },
});
