// @ts-check

import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://cescovalle.com',
  // Pages are prerendered. Only Astro Actions (the Start form's `start.submit`)
  // run on demand, in the Cloudflare Worker.
  output: 'static',
  adapter: cloudflare(),

  env: {
    schema: {
      // Secrets for the Start form, read at runtime from the Worker env
      // (`.dev.vars` locally, `wrangler secret put` in production). Optional so a
      // missing one degrades to a recorded failure instead of crashing the action;
      // see docs/runbooks/start-form.md.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      EMAIL_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      INQUIRY_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      TURNSTILE_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Inlined into the client bundle at build time, so production builds must set
      // it. The default is Cloudflare's always-passes test site key.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        default: '1x00000000000000000000AA',
      }),
    },
  },

  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [react(), mdx()],
});
