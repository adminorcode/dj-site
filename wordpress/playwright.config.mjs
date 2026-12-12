import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.SCORPION_BASE_URL ?? 'http://localhost:8889';

export default defineConfig({
  testDir: './tests',
  outputDir: './.local/test-results',
  globalSetup: './tests/support/global-setup.mjs',
  workers: 1,
  reporter: [['list']],
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    // Plano 004 (AC-12): navegador com suporte diferente a scroll-driven animations.
    { name: 'firefox', testMatch: /motion\.spec\.mjs/, use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } } },
  ],
});
