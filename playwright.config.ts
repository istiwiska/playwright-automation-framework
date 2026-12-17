import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';

const isCI = Boolean(process.env.CI);
const ui = { testDir: './tests/ui' };

export default defineConfig({
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: env.uiBaseUrl,
    testIdAttribute: 'data-test',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', ...ui, use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', ...ui, use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile-chrome', ...ui, use: { ...devices['Pixel 7'] } },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiBaseUrl, extraHTTPHeaders: { Accept: 'application/json' } },
    },
  ],
});
