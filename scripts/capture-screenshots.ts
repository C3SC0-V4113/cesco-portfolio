/**
 * Captures project screenshots for the case studies with Playwright.
 *
 * Usage (run it under the shared lock on shared machines):
 *
 *   node scripts/capture-screenshots.ts
 *   node scripts/capture-screenshots.ts 'checkpoint/home=https://checkpoint.cescovalle.com/'
 *   node scripts/capture-screenshots.ts --themes=light 'lumen/home=https://example.com/'
 *
 * Each target is `<project>/<name>=<url>`. Append `|<css selector>` to shoot the
 * first link matching the selector on that page instead of the page itself,
 * e.g. the newest article of a listing:
 *
 *   'checkpoint/article=https://checkpoint.cescovalle.com/es/analisis/|main a[href^="/es/analisis/"]'
 *
 * Without targets it captures `defaultTargets`. Files are written to
 * `<out>/<project>/<name>-<theme>.jpg` (default out: `src/assets/projects`),
 * at a 1440×900 viewport with reduced motion so nothing is caught mid-animation.
 * Astro optimizes them again at build time; JPEG keeps the sources small.
 *
 * Options: `--themes=light,dark` (default both, emulated with
 * `prefers-color-scheme`), `--out=<dir>`, `--width=<px>`, `--height=<px>`,
 * `--theme-storage=<key>` for sites that ignore the system preference and read
 * a stored choice instead: the theme name is written to `localStorage[<key>]`
 * before each page loads, e.g. `--theme-storage=lumen:site:theme`.
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { chromium, type Page } from '@playwright/test';

type Theme = 'light' | 'dark';

interface Target {
  project: string;
  name: string;
  url: string;
  /** Selector of a link on `url` whose page is captured instead. */
  follow?: string;
}

const defaultTargets: readonly string[] = [
  'checkpoint/home=https://checkpoint.cescovalle.com/',
  'checkpoint/article=https://checkpoint.cescovalle.com/es/analisis/|main a[href^="/es/analisis/"]',
];

function parseTarget(value: string): Target {
  const match = /^([a-z0-9-]+)\/([a-z0-9-]+)=([^|]+)(?:\|(.+))?$/.exec(value);
  if (!match) {
    throw new Error(`Invalid target "${value}". Expected <project>/<name>=<url>[|<selector>].`);
  }
  const [, project, name, url, follow] = match;
  return { project, name, url: new URL(url).href, follow };
}

/** A viewport size must be a positive whole number of CSS pixels. */
function parsePixels(flag: string, value: string): number {
  if (!/^[1-9]\d*$/.test(value)) {
    throw new Error(`${flag} must be a positive integer, got "${value}".`);
  }
  return Number(value);
}

function parseArgs(argv: readonly string[]) {
  const options = {
    themes: ['light', 'dark'] as Theme[],
    out: 'src/assets/projects',
    width: 1440,
    height: 900,
    themeStorage: undefined as string | undefined,
  };
  const targets: Target[] = [];

  for (const arg of argv) {
    const [flag, value = ''] = arg.split(/=(.*)/s, 2);
    if (flag === '--themes') {
      options.themes = value
        .split(',')
        .filter((theme): theme is Theme => theme === 'light' || theme === 'dark');
    } else if (flag === '--out') {
      options.out = value;
    } else if (flag === '--width') {
      options.width = parsePixels('--width', value);
    } else if (flag === '--height') {
      options.height = parsePixels('--height', value);
    } else if (flag === '--theme-storage') {
      options.themeStorage = value;
    } else if (arg.startsWith('--')) {
      throw new Error(`Unknown option ${arg}`);
    } else {
      targets.push(parseTarget(arg));
    }
  }

  return { ...options, targets: targets.length > 0 ? targets : defaultTargets.map(parseTarget) };
}

async function resolveUrl(page: Page, target: Target): Promise<string> {
  if (!target.follow) return target.url;

  await page.goto(target.url, { waitUntil: 'networkidle' });
  const href = await page.locator(target.follow).first().getAttribute('href');
  if (!href) throw new Error(`No link matches "${target.follow}" on ${target.url}`);
  return new URL(href, target.url).href;
}

async function main(): Promise<void> {
  const { themes, out, width, height, themeStorage, targets } = parseArgs(process.argv.slice(2));
  const browser = await chromium.launch();
  let failures = 0;

  try {
    for (const theme of themes) {
      const context = await browser.newContext({
        viewport: { width, height },
        colorScheme: theme,
        reducedMotion: 'reduce',
      });
      if (themeStorage) {
        await context.addInitScript(
          ([key, value]) => {
            localStorage.setItem(key, value);
          },
          [themeStorage, theme] as const
        );
      }
      const page = await context.newPage();

      for (const target of targets) {
        const file = path.join(out, target.project, `${target.name}-${theme}.jpg`);
        try {
          const url = await resolveUrl(page, target);
          await page.goto(url, { waitUntil: 'networkidle' });
          await page.evaluate(() => document.fonts.ready);
          await mkdir(path.dirname(file), { recursive: true });
          await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
          console.warn(`saved ${file} (${url})`);
        } catch (error) {
          failures += 1;
          console.error(`failed ${file}:`, error instanceof Error ? error.message : error);
        }
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  if (failures > 0) process.exitCode = 1;
}

await main();
