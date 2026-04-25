import { defineConfig } from '@playwright/test';
import 'dotenv/config';

const isLambdaTest =
  (process.env.RUNNING_IN_TEAMCITY === 'true' || process.env.RUNNING_IN_DOCKER === 'true') &&
  process.env.RUNNING_WITHOUT_VIDEO !== 'true';

const ltCapabilities = isLambdaTest
  ? {
      browserName:    'Chrome',
      browserVersion: 'latest',
      'LT:Options': {
        platform:  'Windows 11',
        build:     process.env.LT_BUILD ?? 'Colorjob Auto Tests',
        name:      'Colorjob Test',
        user:      process.env.LT_USERNAME   ?? '',
        accessKey: process.env.LT_ACCESS_KEY ?? '',
        network:   true,
        video:     true,
        console:   true,
        terminal:  true,
        timezone:  process.env.LT_TIMEZONE ?? 'UTC',
      },
    }
  : null;

export default defineConfig({
  globalSetup: './globalSetup',

  // Sequential tests share describe-scope variables — must run in a single worker
  workers: 1,

  // Overall test timeout — 10 minutes per test
  timeout: 10 * 60_000,
  expect: { timeout: 10_000 },

  // Stop test run on first failure in CI
  forbidOnly: !!process.env.CI,
  retries: 0,

  // HTML report in colorjob/ folder (mirrors mochawesome output dir)
  reporter: [
    ['html', { outputFolder: 'colorjob/report', open: 'never' }],
    ['list'],
  ],

  use: {
    baseURL:           process.env.BASE_URL || 'https://dev-frontend.colorjob.terenbro.com',
    viewport:          { width: parseInt(process.env.VIEWPORT_WIDTH || '1440'), height: parseInt(process.env.VIEWPORT_HEIGHT || '900') },
    ignoreHTTPSErrors: true,
    acceptDownloads:   true,
    permissions:       ['clipboard-read', 'clipboard-write'],

    // Locator action timeout (click, fill, hover, etc.) — 10 seconds
    actionTimeout: 10_000,

    // Screenshots and video on failure — replaces hooks/root.hooks.ts
    screenshot: 'only-on-failure',
    video:      'retain-on-failure',

    // LambdaTest: connect to remote browser instead of launching locally
    ...(ltCapabilities
      ? {
          connectOptions: {
            wsEndpoint: `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(ltCapabilities))}`,
          },
        }
      : {}),
  },

  projects: [
    // Sequential tests — single worker, pre-authenticated as Super Admin by default
    {
      name:    'sequential',
      testDir: './test',
      testMatch: ['**/*.test.ts', '**/*.spec.ts'],
      use: {
        storageState:  'auth-storage/sa.json',
      },
    },

    // Parallel tests — each test gets a fresh browser + login
    {
      name:         'parallel',
      testDir:      './test_parallel',
      fullyParallel: true,
    },
  ],
});
