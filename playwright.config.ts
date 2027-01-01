import { defineConfig, devices } from '@playwright/test';

// Browser tests (e2e/*.pw.ts) on chromium, firefox and webkit. CI runs all three in the pinned Playwright
// image. Locally: npx playwright install chromium firefox webkit; --project=<name> runs one.
// The page is served from dist/ by `vite preview` on 127.0.0.1.
const page = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 };

export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.pw.ts', // not *.test.ts, so vitest never picks these up
  workers: 1,
  retries: 0,
  timeout: 60_000,
  globalTimeout: 10 * 60_000,
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173/', timezoneId: 'UTC', locale: 'en-GB', trace: 'retain-on-failure' },
  // a project's `use` wins over the top-level `use`; the page size goes after each device preset
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], ...page } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], ...page } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], ...page } },
  ],
  webServer: {
    // node, not npx: under npx the preview server can outlive the run
    command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
