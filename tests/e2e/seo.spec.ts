import { expect, test, type Page } from '@playwright/test';

import { missingPages, sitePages, SITE_URL } from './support/site-pages';

/** Head metadata of a page, read once per visit. */
async function readHead(page: Page) {
  return page.evaluate(() => {
    const attr = (selector: string, name: string) =>
      document.head.querySelector(selector)?.getAttribute(name) ?? null;
    return {
      lang: document.documentElement.lang,
      title: document.title,
      description: attr('meta[name="description"]', 'content'),
      canonical: attr('link[rel="canonical"]', 'href'),
      robots: attr('meta[name="robots"]', 'content'),
      ogUrl: attr('meta[property="og:url"]', 'content'),
      ogImage: attr('meta[property="og:image"]', 'content'),
      hreflang: Object.fromEntries(
        [...document.head.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => [
          link.getAttribute('hreflang'),
          link.getAttribute('href'),
        ])
      ),
    };
  });
}

const absolute = (path: string) => new URL(path, SITE_URL).href;

// Server-rendered head tags are the same in every engine, so this runs once.
test.describe('SEO', { tag: '@chromium-only' }, () => {
  test('gives every page its own canonical, hreflang pair and Open Graph image', async ({
    page,
  }) => {
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();

    for (const { name, locale, path, alternates } of sitePages) {
      await page.goto(path);
      const head = await readHead(page);
      const label = `${name} (${locale})`;

      expect(head.lang, label).toBe(locale);
      expect(head.robots, label).toBeNull();
      expect(head.canonical, label).toBe(absolute(path));
      expect(head.ogUrl, label).toBe(absolute(path));
      expect(head.ogImage, label).toBe(absolute(`/og/og-${locale}.png`));
      expect(head.hreflang, label).toEqual({
        es: absolute(alternates.es),
        en: absolute(alternates.en),
        'x-default': absolute(alternates.es),
      });

      expect(head.title, label).toBeTruthy();
      expect(head.description, label).toBeTruthy();
      expect(titles.get(head.title), `${label} repeats a title`).toBeUndefined();
      expect(descriptions.get(head.description!), `${label} repeats a description`).toBeUndefined();
      titles.set(head.title, label);
      descriptions.set(head.description!, label);
    }
  });

  test('serves the Open Graph images at 1200×630', async ({ page }) => {
    for (const locale of ['es', 'en']) {
      const response = await page.request.get(`/og/og-${locale}.png`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toBe('image/png');

      // PNG IHDR: width and height are the big-endian integers at bytes 16 and 20.
      const png = await response.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    }
  });

  test('lists every published page in the sitemap and points robots.txt to it', async ({
    page,
  }) => {
    const sitemap = await (await page.request.get('/sitemap.xml')).text();
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();

    expect(locs).toEqual(sitePages.map(({ path }) => absolute(path)).sort());

    const robots = await (await page.request.get('/robots.txt')).text();
    expect(robots).toContain(`Sitemap: ${absolute('/sitemap.xml')}`);
  });

  test('keeps the 404 page out of the index', async ({ page }) => {
    for (const path of Object.values(missingPages)) {
      await page.goto(path);
      const head = await readHead(page);

      expect(head.robots).toBe('noindex');
      expect(head.canonical).toBeNull();
      expect(head.hreflang).toEqual({});
    }
  });
});
