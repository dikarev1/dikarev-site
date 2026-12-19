// Настройки Playwright.
// По умолчанию тесты поднимают сайт локально (npx serve) и проверяют его.
// Чтобы проверить живой сайт:  npm run test:prod  (или BASE_URL=https://... npx playwright test)
const { defineConfig, devices } = require('@playwright/test');

const BASE_URL = process.env.BASE_URL || 'http://localhost:4173';
const isLocal = !process.env.BASE_URL;

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  // Локальный сервер. cleanUrls в serve включены по умолчанию — как на Vercel.
  webServer: isLocal
    ? {
        command: 'npx serve . -l 4173 --no-clipboard',
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
      }
    : undefined,
});
