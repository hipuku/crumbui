import { defineConfig, devices } from '@playwright/test';

// The website is tested as built. The React examples use the built package. Run `npm run build` first
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.js',
  fullyParallel: true,
  workers: 4,
  // GitHub's computers are slower, and some tests measure movement
  retries: process.env.CI ? 2 : 0,
  forbidOnly: !!process.env.CI,
  timeout: 20_000,
  // On GitHub, a failed run keeps a report to download
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4401', trace: 'on-first-retry', viewport: { width: 1300, height: 900 } },
  projects: ['chromium', 'firefox', 'webkit'].map(name => ({ name, use: { ...devices[{ chromium: 'Desktop Chrome', firefox: 'Desktop Firefox', webkit: 'Desktop Safari' }[name]], viewport: { width: 1300, height: 900 } } })),
  webServer: [
    { command: 'npm run preview -- --strictPort', url: 'http://localhost:4401', reuseExistingServer: true },
    { command: 'node scripts/examples.mjs && npx vite --config tests/fixtures/vite.config.js', url: 'http://localhost:4402', reuseExistingServer: true },
  ],
});
