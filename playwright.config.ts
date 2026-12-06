import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/a11y',
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://127.0.0.1:4173', colorScheme: 'light', reducedMotion: 'reduce' },
  webServer: { command: 'node scripts/serve.ts web 4173', url: 'http://127.0.0.1:4173/style-guide.html', reuseExistingServer: !process.env.CI },
});
