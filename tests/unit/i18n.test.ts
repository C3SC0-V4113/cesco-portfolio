import { describe, expect, it } from 'vitest';

import { en, es } from '@/i18n/messages';
import {
  alternatePath,
  getLocale,
  localeAlternates,
  localeFromPath,
  localizedPath,
  publishedRouteKeys,
  resolvePageUrls,
  routes,
} from '@/i18n/routes';

function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shapeOf);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, shapeOf(child)])
    );
  }
  return typeof value;
}

describe('localized messages', () => {
  it('gives English exactly the shape of Spanish', () => {
    expect(shapeOf(en)).toEqual(shapeOf(es));
  });

  it('has no empty strings', () => {
    const strings = JSON.stringify([es, en]).match(/""/g);

    expect(strings).toBeNull();
  });

  it('shortens the header CTA to the start of its full label', () => {
    for (const { chrome } of [es, en]) {
      expect(chrome.startCta.startsWith(`${chrome.startCtaShort} `)).toBe(true);
    }
  });
});

describe('localeFromPath', () => {
  it('reads English from the /en prefix only', () => {
    expect(localeFromPath('/en/')).toBe('en');
    expect(localeFromPath('/en')).toBe('en');
    expect(localeFromPath('/en/missing/page')).toBe('en');
    expect(localeFromPath('/english/')).toBe('es');
    expect(localeFromPath('/no-existe/')).toBe('es');
    expect(localeFromPath('/')).toBe('es');
  });
});

describe('getLocale', () => {
  it('returns the locale Astro reports', () => {
    expect(getLocale('en')).toBe('en');
    expect(getLocale('es')).toBe('es');
  });

  it('falls back to Spanish for unknown or missing locales', () => {
    expect(getLocale(undefined)).toBe('es');
    expect(getLocale('fr')).toBe('es');
  });
});

describe('localizedPath', () => {
  it.each([
    ['home', '/', '/en/'],
    ['work', '/trabajo/', '/en/work/'],
    ['how', '/como-trabajo/', '/en/how-i-work/'],
    ['about', '/sobre-mi/', '/en/about/'],
    ['start', '/empezar/', '/en/start/'],
  ] as const)('maps %s to %s and %s', (routeKey, esPath, enPath) => {
    expect(localizedPath(routeKey, 'es')).toBe(esPath);
    expect(localizedPath(routeKey, 'en')).toBe(enPath);
  });
});

describe('alternatePath', () => {
  it.each([
    ['/', 'en', '/en/'],
    ['/en/', 'es', '/'],
    ['/en', 'es', '/'],
    ['/como-trabajo', 'en', '/en/how-i-work/'],
    ['/en/how-i-work/', 'es', '/como-trabajo/'],
    ['/sobre-mi/', 'en', '/en/about/'],
    ['/en/start', 'es', '/empezar/'],
    ['/trabajo', 'en', '/en/work/'],
  ] as const)('translates %s to %s as %s', (path, locale, expected) => {
    expect(alternatePath(path, locale)).toBe(expected);
  });

  it('keeps the case study slug when switching language', () => {
    expect(alternatePath('/trabajo/checkpoint', 'en')).toBe('/en/work/checkpoint/');
    expect(alternatePath('/en/work/checkpoint/', 'es')).toBe('/trabajo/checkpoint/');
  });

  it('returns the same page when the target is the current locale', () => {
    expect(alternatePath('/en/about/', 'en')).toBe('/en/about/');
    expect(alternatePath('/trabajo/checkpoint/', 'es')).toBe('/trabajo/checkpoint/');
  });

  it('falls back to the home of the target locale for unknown paths', () => {
    expect(alternatePath('/no-existe/', 'en')).toBe('/en/');
    expect(alternatePath('/en/missing/', 'es')).toBe('/');
  });
});

describe('localeAlternates', () => {
  it('returns every locale path for a known page', () => {
    expect(localeAlternates('/como-trabajo')).toEqual({
      es: '/como-trabajo/',
      en: '/en/how-i-work/',
    });
    expect(localeAlternates('/en/work/checkpoint')).toEqual({
      es: '/trabajo/checkpoint/',
      en: '/en/work/checkpoint/',
    });
  });

  it('returns null for paths outside the route map', () => {
    expect(localeAlternates('/404')).toBeNull();
    expect(localeAlternates('/en/missing/')).toBeNull();
  });
});

describe('resolvePageUrls', () => {
  const site = new URL('https://cescovalle.com');

  it('builds canonical and hreflang URLs for a known page', () => {
    expect(resolvePageUrls('/en/about', 'en', site)).toEqual({
      canonical: 'https://cescovalle.com/en/about/',
      alternates: {
        es: 'https://cescovalle.com/sobre-mi/',
        en: 'https://cescovalle.com/en/about/',
      },
    });
  });

  it('keeps the current path as canonical and drops alternates for unknown pages', () => {
    expect(resolvePageUrls('/404', 'es', site)).toEqual({
      canonical: 'https://cescovalle.com/404/',
      alternates: null,
    });
  });

  it('uses explicit alternates when a page passes them', () => {
    const urls = resolvePageUrls('/whatever/', 'es', site, { es: '/a/', en: '/en/b/' });

    expect(urls).toEqual({
      canonical: 'https://cescovalle.com/a/',
      alternates: { es: 'https://cescovalle.com/a/', en: 'https://cescovalle.com/en/b/' },
    });
  });
});

describe('publishedRouteKeys', () => {
  it('lists only routes whose pages exist', () => {
    const keys = publishedRouteKeys();

    expect(keys).toContain('home');
    expect(keys.every((key) => routes[key].published)).toBe(true);
  });
});
