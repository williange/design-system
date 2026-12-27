import { defineConfig } from '@playwright/test';

// Teste visual/responsivo da prévia (gallery) num Chromium de verdade.
// Antes: pnpm gallery. Local sem download do navegador: PW_CHROMIUM=/caminho/do/chromium pnpm e2e.
export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    launchOptions: process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--no-sandbox', '--no-zygote'] } : {},
  },
  webServer: { command: 'node e2e/serve.mjs 4173', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI, timeout: 30_000 },
});
