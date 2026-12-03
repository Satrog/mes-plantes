import { defineConfig, devices } from '@playwright/test'

const isDevMode = process.env.PW_DEV === '1'
const port = Number(process.env.PW_PORT || (isDevMode ? 4174 : 4173))
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${port}`

const serverCommand = isDevMode
  ? `npx vite --host 127.0.0.1 --port ${port} --strictPort`
  : `npm run build && npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: serverCommand,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
