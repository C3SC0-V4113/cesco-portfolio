import { defineConfig, devices } from '@playwright/test';

// Each worktree or agent can pick its own port so parallel runs never collide.
const port = Number(process.env.E2E_PORT ?? 4321);
const baseUrl = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,
  reporter: 'html',
  use: {
    baseURL: baseUrl,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      // Tests that crash Playwright's Firefox build itself (not the site); each
      // tagged test explains why. `@chromium-only` suites check things that do
      // not depend on the engine (axe matrix, head tags) and run once.
      grepInvert: /@no-firefox|@chromium-only/,
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, grepInvert: /@chromium-only/ },
  ],
  webServer: {
    // Test the production build, served by the Cloudflare adapter preview.
    command: `pnpm run build && pnpm exec astro preview --host 127.0.0.1 --port ${port}`,
    // Keep Astro's agent auto-backgrounding off so Playwright supervises the server.
    env: { ASTRO_PREVIEW_BACKGROUND: '1' },
    url: baseUrl,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
