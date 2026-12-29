import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/report.json' }]
  ],
  use: {
    baseURL: 'https://playwright.dev',
    trace: 'retain-on-failure',
  },
});
