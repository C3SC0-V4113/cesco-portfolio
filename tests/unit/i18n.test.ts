import { describe, expect, it } from 'vitest';

import { en, es } from '@/i18n/messages';
import { alternatePath, getLocale, localizedPath, publishedRouteKeys, routes } from '@/i18n/routes';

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

describe('publishedRouteKeys', () => {
  it('lists only routes whose pages exist', () => {
    const keys = publishedRouteKeys();

    expect(keys).toContain('home');
    expect(keys.every((key) => routes[key].published)).toBe(true);
  });
});
