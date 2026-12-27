import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4177/dead-route/'
const desktop = { width: 1280, height: 720 }
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  workers: 1,
  reporter: 'list',
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: process.env.RELAY_EXTENDED === '1' ? [
    { name: 'firefox-full', use: { browserName: 'firefox', viewport: desktop } },
    { name: 'canvas', use: { browserName: 'chromium', viewport: desktop, launchOptions: { args: ['--disable-webgl'] } } },
    { name: 'high-dpi', use: { browserName: 'chromium', viewport: desktop, deviceScaleFactor: 1.25 } },
  ] : [
    { name: 'chromium', use: { browserName: 'chromium', viewport: desktop } },
    { name: 'compact', use: { browserName: 'chromium', viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' } },
    { name: 'firefox', grep: /smoke/, use: { browserName: 'firefox', viewport: desktop } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4177 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
