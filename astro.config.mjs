// @ts-check

import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';
import { loadEnv } from 'vite';

import {
  TURNSTILE_DEFAULT_SITE_KEY,
  turnstileSiteKeyWarning,
} from './src/lib/turnstile-site-key.ts';

/** Shouts during `astro build` when the client bundle gets a Turnstile test site key. */
function turnstileSiteKeyCheck() {
  return {
    name: 'turnstile-site-key-check',
    hooks: {
      /** @param {{ logger: import('astro').AstroIntegrationLogger }} options */
      'astro:build:start': ({ logger }) => {
        const siteKey = loadEnv('production', process.cwd(), '').PUBLIC_TURNSTILE_SITE_KEY;
        const warning = turnstileSiteKeyWarning(siteKey);
        if (warning) logger.warn(warning);
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://cescovalle.com',
  // Pages are prerendered. Only Astro Actions (the Start form's `start.submit`)
  // and the 404 page (which reads the locale from the path) run on demand, in
  // the Cloudflare Worker.
  output: 'static',
  // `compile` optimizes every image with Sharp during the build, so the Worker
  // needs no Cloudflare Images binding (all images live on prerendered pages).
  adapter: cloudflare({ imageService: 'compile' }),
  // Nothing uses Astro sessions; off, the adapter provisions no SESSION KV.
  session: false,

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
      // Local preview only: lets a production build use Turnstile test secrets
      // and local hostnames. Never set it on the deployed Worker.
      TURNSTILE_ALLOW_TEST_SECRET: envField.boolean({
        context: 'server',
        access: 'secret',
        default: false,
      }),
      // Inlined into the client bundle at build time, so production builds must set
      // it. The default is Cloudflare's always-passes test site key.
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: 'client',
        access: 'public',
        default: TURNSTILE_DEFAULT_SITE_KEY,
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

  integrations: [react(), mdx(), turnstileSiteKeyCheck()],
});
