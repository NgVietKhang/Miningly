import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173'
const demoDir = process.env.MININGLY_DEMO_DIR
const chromium =
  process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)

export default defineConfig({
  testDir: 'tests',
  workers: 3,
  use: {
    baseURL,
    browserName: 'chromium',
    launchOptions: { executablePath: chromium },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 }, hasTouch: true } },
    {
      name: 'mobile',
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: 'reduce',
      },
    },
  ],
  webServer: {
    cwd: demoDir,
    command: demoDir ? 'node demo.mjs' : 'npm run build && node demo.mjs',
    env: { PORT: '4173' },
    url: baseURL,
  },
})
