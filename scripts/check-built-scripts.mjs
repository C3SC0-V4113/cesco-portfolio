// Post-build guard against dropped component scripts (withastro/astro#17366 dropped
// them on some Astro 7.2.x builds). Runs after `astro build` on dist/client and
// guarantees, for every built HTML page:
//   1. every local module script it references (<script type="module" src>) was
//      emitted, and so was every relative chunk those scripts import;
//   2. for each hook in `requiredModules` present in the page markup, the page's
//      module code (inline modules plus referenced chunks and their imports)
//      contains every one of that hook's needles, i.e. the code that wires the
//      hook shipped.
// Astro inlines small bundled scripts, so the code may be inline or in a chunk.
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';

/**
 * Hook attribute in the markup → strings that survive minification in the modules
 * that wire it (keep each a string literal in our own source). One entry per hook.
 */
const requiredModules = [
  {
    hook: 'data-theme-toggle',
    needles: ['[data-theme-toggle]'],
    source: 'initThemeToggle() in src/lib/theme.ts',
  },
  // A page with entrance motion holds it hidden (data-motion-pending) until
  // mountSiteMotion() builds it, so the whole site-motion bundle must ship.
  {
    hook: 'data-motion',
    needles: [
      // buildPageMotion() in src/lib/motion/page-motion.ts releases the hold.
      'data-motion-pending',
      // initEnter() in src/lib/motion/enter.ts builds the entrance.
      '[data-motion="enter"]',
      // initSmoothScroll() in src/lib/motion/smooth-scroll.ts marks <html>.
      'data-smooth-scroll',
    ],
    source: 'mountSiteMotion() in src/lib/motion/site-motion.ts',
  },
  // Home view motion, built by mountSiteMotion() through buildPageMotion().
  {
    hook: 'data-hero-mark',
    needles: ['[data-mark-intro]'],
    source: 'initHeroMark() in src/lib/motion/hero-mark.ts',
  },
  {
    hook: 'data-how',
    needles: ['[data-how-step]'],
    source: 'initHomeHow() in src/lib/motion/home-how.ts',
  },
  // Work and case views, built the same way.
  {
    hook: 'data-deck',
    needles: ['[data-deck-enter]'],
    source: 'initWorkDeck() in src/lib/motion/work-deck.ts',
  },
  {
    hook: 'data-chapters',
    needles: ['[data-chapter-link]'],
    source: 'initCaseChapters() in src/lib/motion/case-chapters.ts',
  },
  // How I work view, built the same way.
  {
    hook: 'data-phases',
    needles: ['[data-phases-rail-fill]'],
    source: 'initPhases() in src/lib/motion/phases.ts',
  },
  // About view, built the same way.
  {
    hook: 'data-timeline',
    needles: ['[data-timeline-fill]'],
    source: 'initTimeline() in src/lib/motion/timeline.ts',
  },
];

const clientDir = process.argv[2] ?? 'dist/client';
const errors = [];

async function listFiles(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

/** Reads a chunk and, recursively, the relative chunks it imports. */
async function collectChunk(path, from, seen) {
  if (seen.has(path)) return '';
  seen.add(path);
  let code;
  try {
    code = await readFile(path, 'utf8');
  } catch {
    errors.push(`${from} references ${relative(clientDir, path)}, which was not emitted.`);
    return '';
  }
  let all = code;
  for (const [, specifier] of code.matchAll(/(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) {
    all += await collectChunk(join(dirname(path), specifier), relative(clientDir, path), seen);
  }
  return all;
}

const pages = (await listFiles(clientDir)).filter((file) => file.endsWith('.html'));
let wiredHooks = 0;

for (const page of pages) {
  const html = await readFile(page, 'utf8');
  const pageName = relative(clientDir, page);
  const seen = new Set();
  let moduleCode = '';

  for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (!/type="module"/.test(attributes)) continue;
    const src = attributes.match(/\ssrc="([^"]+)"/)?.[1];
    if (src === undefined) {
      moduleCode += body;
    } else if (!/^(https?:)?\/\//.test(src)) {
      const path = src.startsWith('/') ? join(clientDir, src) : join(dirname(page), src);
      moduleCode += await collectChunk(path, pageName, seen);
    }
  }

  for (const { hook, needles, source } of requiredModules) {
    if (!new RegExp(`\\s${hook}(?=[\\s=>/])`).test(html)) continue;
    const missing = needles.filter((needle) => !moduleCode.includes(needle));
    if (missing.length === 0) {
      wiredHooks += 1;
    } else {
      errors.push(
        `${pageName} has [${hook}] but ships no module code with ${missing.join(', ')} (${source}).`
      );
    }
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(`check-built-scripts: ${error}`);
  process.exit(1);
}

process.stdout.write(
  `check-built-scripts: ${pages.length} page(s), ${wiredHooks} hook(s) wired, no missing chunks.\n`
);
