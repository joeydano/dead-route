import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4177/dead-route/'
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  workers: 1,
  reporter: 'list',
  use: { baseURL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', viewport: { width: 1280, height: 720 } } },
    { name: 'compact', use: { browserName: 'chromium', viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce' } },
    { name: 'firefox', grep: /smoke/, use: { browserName: 'firefox', viewport: { width: 1280, height: 720 } } },
  ],
  webServer: {
    command: 'npm run preview -- --port 4177 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
