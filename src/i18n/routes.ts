import { defaultLocale, locales, type Locale } from './messages';

interface RouteDefinition {
  paths: Record<Locale, string>;
  /** Only published routes are linked from the sitemap. Flip it when the page ships. */
  published: boolean;
  /** Child pages such as case studies live under this route with the same slug in every locale. */
  hasChildren?: boolean;
}

/**
 * The one place where localized URLs are defined. Paths end with a slash
 * because pages are built as `<path>/index.html`.
 */
export const routes = {
  home: { paths: { es: '/', en: '/en/' }, published: true },
  work: { paths: { es: '/trabajo/', en: '/en/work/' }, published: false, hasChildren: true },
  how: { paths: { es: '/como-trabajo/', en: '/en/how-i-work/' }, published: false },
  about: { paths: { es: '/sobre-mi/', en: '/en/about/' }, published: false },
  start: { paths: { es: '/empezar/', en: '/en/start/' }, published: false },
} as const satisfies Record<string, RouteDefinition>;

export type RouteKey = keyof typeof routes;

const routeEntries = Object.entries(routes) as [RouteKey, RouteDefinition][];

function isLocale(value: string | undefined): value is Locale {
  return locales.some((locale) => locale === value);
}

/** Normalizes `Astro.currentLocale`, which is undefined outside i18n routes. */
export function getLocale(currentLocale: string | undefined): Locale {
  return isLocale(currentLocale) ? currentLocale : defaultLocale;
}

export function localizedPath(routeKey: RouteKey, locale: Locale): string {
  return routes[routeKey].paths[locale];
}

function withTrailingSlash(path: string): string {
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

/**
 * Returns the path of the same page in `targetLocale`, e.g.
 * `/como-trabajo` → `/en/how-i-work/` and `/trabajo/checkpoint` → `/en/work/checkpoint/`.
 * Unknown paths fall back to the target locale's home.
 */
export function alternatePath(currentPath: string, targetLocale: Locale): string {
  const path = withTrailingSlash(currentPath);

  for (const [, route] of routeEntries) {
    for (const locale of locales) {
      const base = route.paths[locale];
      if (path === base) {
        return route.paths[targetLocale];
      }
      if (route.hasChildren && path.startsWith(base)) {
        return `${route.paths[targetLocale]}${path.slice(base.length)}`;
      }
    }
  }

  return routes.home.paths[targetLocale];
}

export function publishedRouteKeys(): RouteKey[] {
  return routeEntries.filter(([, route]) => route.published).map(([key]) => key);
}
