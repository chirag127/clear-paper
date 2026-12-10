import { defineConfig } from '@playwright/test';

// Runs axe on every route at a phone width (390) and a desktop width (1440).
// The web server builds the site first, then serves dist with astro preview.
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4322',
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'phone-390', use: { viewport: { width: 390, height: 844 } } },
    { name: 'desktop-1440', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4322',
    url: 'http://127.0.0.1:4322/',
    timeout: 300_000,
    reuseExistingServer: !process.env.CI,
  },
});
