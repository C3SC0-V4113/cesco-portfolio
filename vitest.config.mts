import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const stub = (file: string) => new URL(`./tests/unit/stubs/${file}`, import.meta.url).pathname;

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    // Virtual modules that only Astro's build provides; tests mock them further.
    alias: {
      'astro:actions': stub('astro-actions.ts'),
      'astro:env/server': stub('astro-env-server.ts'),
      'cloudflare:workers': stub('cloudflare-workers.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    // Lets Testing Library register its automatic cleanup after each test.
    globals: true,
    include: ['tests/unit/**/*.test.{ts,tsx}', 'tests/integration/**/*.test.{ts,tsx}'],
    restoreMocks: true,
  },
});
