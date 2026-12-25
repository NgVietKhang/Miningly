import { defineConfig } from '@playwright/test'
import config from './playwright.config'

const target = process.env.MININGLY_PAGES_URL
const baseURL = new URL(target ?? 'http://127.0.0.1:4180/Miningly/')
if (!baseURL.pathname.endsWith('/')) baseURL.pathname += '/'

export default defineConfig({
  ...config,
  testMatch: 'pages.smoke.ts',
  use: { ...config.use, baseURL: baseURL.href },
  webServer: target
    ? undefined
    : {
        command: 'python3 -m http.server 4180 --bind 127.0.0.1 --directory dist-pages',
        url: baseURL.href,
      },
})
