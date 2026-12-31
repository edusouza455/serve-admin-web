import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  reporter: 'list',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  ...(process.env.E2E_MANAGED
    ? {}
    : {
        webServer: {
          command: 'node tests/e2e/static-server.mjs',
          url: 'http://127.0.0.1:4173',
          reuseExistingServer: false,
          timeout: 30000
        }
      })
})
