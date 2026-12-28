/**
 * Renders the Open Graph images `public/og/og-<locale>.png` (1200×630) from the
 * development-only page `src/pages/og/[card].astro`.
 *
 * Usage (run it under the shared lock on shared machines):
 *
 *   node scripts/capture-og.ts               # starts `astro dev` on port 4329, then stops it
 *   node scripts/capture-og.ts --port=4400
 *   node scripts/capture-og.ts --base=http://127.0.0.1:4321   # use a dev server already running
 *
 * Rerun it after changing the home headline, the site name or the dark-theme
 * tokens, and commit the PNGs: the layout points `og:image` at them.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';

import { chromium } from '@playwright/test';

const locales = ['es', 'en'] as const;
const outDir = 'public/og';
const size = { width: 1200, height: 630 };

function parseArgs(argv: readonly string[]) {
  const options = { port: 4329, base: undefined as string | undefined };
  for (const arg of argv) {
    const [flag, value = ''] = arg.split(/=(.*)/s, 2);
    if (flag === '--port' && /^[1-9]\d*$/.test(value)) options.port = Number(value);
    else if (flag === '--base') options.base = new URL(value).origin;
    else throw new Error(`Unknown option "${arg}". Use --port=<n> or --base=<url>.`);
  }
  return options;
}

/** Fails at once when another process already listens on the port the dev server needs. */
async function assertPortFree(port: number): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const probe = createServer();
    probe.once('error', () =>
      reject(new Error(`Port ${port} is already in use. Stop that server or pass --port=<n>.`))
    );
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve()));
  });
}

async function waitForServer(url: string, server?: ChildProcess, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (server && (server.exitCode !== null || server.signalCode !== null)) {
      throw new Error(`The dev server exited before it was ready (code ${server.exitCode}).`);
    }
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`The dev server did not answer at ${url}.`);
}

function startDevServer(port: number): ChildProcess {
  return spawn('pnpm', ['exec', 'astro', 'dev', '--host', '127.0.0.1', '--port', String(port)], {
    // Keeps Astro from backgrounding itself when an agent runs the script.
    env: { ...process.env, ASTRO_DEV_BACKGROUND: '1' },
    stdio: 'ignore',
    detached: true,
  });
}

function stopDevServer(server: ChildProcess): void {
  if (server.pid === undefined) return;
  try {
    // Negative pid: the whole process group, so pnpm's child dies too.
    process.kill(-server.pid, 'SIGTERM');
  } catch {
    // Already gone.
  }
}

async function capture(base: string): Promise<void> {
  await mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: size,
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    for (const locale of locales) {
      await page.goto(`${base}/og/card-${locale}/`, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        // The dev server's toolbar floats over the bottom of the card.
        document.querySelector('astro-dev-toolbar')?.remove();
        await document.fonts.ready;
      });
      const file = path.join(outDir, `og-${locale}.png`);
      await page.locator('[data-og-card]').screenshot({ path: file });
      console.warn(`Wrote ${file}`);
    }
  } finally {
    await browser.close();
  }
}

const options = parseArgs(process.argv.slice(2));
if (!options.base) await assertPortFree(options.port);
const server = options.base ? undefined : startDevServer(options.port);
const base = options.base ?? `http://127.0.0.1:${options.port}`;

// The dev server is detached in its own process group, so an interrupted run
// must stop it itself or it keeps the port.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    if (server) stopDevServer(server);
    process.exit(130);
  });
}

try {
  await waitForServer(`${base}/og/card-es/`, server);
  await capture(base);
} finally {
  if (server) stopDevServer(server);
}
