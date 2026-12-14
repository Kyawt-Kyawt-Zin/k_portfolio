import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', fullyParallel: true, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4175', browserName: 'chromium', channel: 'msedge', trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [{ name: 'desktop', use: { viewport: { width: 1440, height: 1000 } } }, { name: 'mobile', use: { ...devices['iPhone 13'], deviceScaleFactor: 1, defaultBrowserType: 'chromium', channel: 'msedge' } }],
  webServer: { command: 'node server/index.js', port: 4175, reuseExistingServer: !process.env.CI, env: { PORT: '4175', HOST: '127.0.0.1', PUBLIC_ORIGIN: 'http://127.0.0.1:4175' } },
});
