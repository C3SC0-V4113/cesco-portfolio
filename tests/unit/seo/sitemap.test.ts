import { describe, expect, it, vi } from 'vitest';

import { GET as robots } from '@/pages/robots.txt';
import { GET as sitemap } from '@/pages/sitemap.xml';

vi.mock('@/features/work/server/projects', () => ({
  // Case pages come from the collection; two stand-ins are enough.
  getProjects: async (locale: string) => [
    { id: `${locale}/checkpoint`, data: { order: 1, title: 'Checkpoint' } },
    { id: `${locale}/lumen`, data: { order: 2, title: 'Lumen' } },
  ],
}));

const site = new URL('https://cescovalle.com');

type Endpoint = (context: { site: URL | undefined }) => Response | Promise<Response>;

/** `null` stands for a build without `site` in the Astro config. */
async function call(endpoint: unknown, siteUrl: URL | null = site): Promise<Response> {
  return (endpoint as Endpoint)({ site: siteUrl ?? undefined });
}

function entries(xml: string) {
  return [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)].map(([, loc, links]) => ({
    loc,
    alternates: Object.fromEntries(
      [...links.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, href]) => [
        lang,
        href,
      ])
    ),
  }));
}

describe('sitemap.xml', () => {
  it('lists every published route and case page in both locales', async () => {
    const response = await call(sitemap);
    const locs = entries(await response.text()).map((entry) => entry.loc);

    expect(response.headers.get('Content-Type')).toBe('application/xml; charset=utf-8');
    expect(locs).toEqual([
      'https://cescovalle.com/',
      'https://cescovalle.com/en/',
      'https://cescovalle.com/trabajo/',
      'https://cescovalle.com/en/work/',
      'https://cescovalle.com/como-trabajo/',
      'https://cescovalle.com/en/how-i-work/',
      'https://cescovalle.com/sobre-mi/',
      'https://cescovalle.com/en/about/',
      'https://cescovalle.com/empezar/',
      'https://cescovalle.com/en/start/',
      'https://cescovalle.com/trabajo/checkpoint/',
      'https://cescovalle.com/en/work/checkpoint/',
      'https://cescovalle.com/trabajo/lumen/',
      'https://cescovalle.com/en/work/lumen/',
    ]);
  });

  it('pairs each URL with its translation and an x-default on the Spanish page', async () => {
    const xml = await (await call(sitemap)).text();
    const howPages = entries(xml).filter((entry) => /how-i-work|como-trabajo/.test(entry.loc));

    expect(howPages).toHaveLength(2);
    for (const { alternates } of howPages) {
      expect(alternates).toEqual({
        es: 'https://cescovalle.com/como-trabajo/',
        en: 'https://cescovalle.com/en/how-i-work/',
        'x-default': 'https://cescovalle.com/como-trabajo/',
      });
    }
  });

  it('answers 404 without a configured site', async () => {
    expect((await call(sitemap, null)).status).toBe(404);
  });
});

describe('robots.txt', () => {
  it('allows everything and points to the sitemap', async () => {
    const text = await (await call(robots)).text();

    expect(text).toBe('User-agent: *\nAllow: /\nSitemap: https://cescovalle.com/sitemap.xml\n');
  });
});
