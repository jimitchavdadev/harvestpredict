import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const chromePath =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ||
  process.env.CHROME_BIN ||
  '/home/zoro/.cache/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

export default defineConfig({
  testDir: './e2e',
  timeout: 30000,
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:13406',
    headless: true,
    launchOptions: fs.existsSync(chromePath) ? { executablePath: chromePath } : undefined,
  },
});
