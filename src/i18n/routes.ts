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
  work: { paths: { es: '/trabajo/', en: '/en/work/' }, published: true, hasChildren: true },
  how: { paths: { es: '/como-trabajo/', en: '/en/how-i-work/' }, published: true },
  about: { paths: { es: '/sobre-mi/', en: '/en/about/' }, published: true },
  start: { paths: { es: '/empezar/', en: '/en/start/' }, published: true },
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

/**
 * The locale a path belongs to by its prefix (`/en/…` is English, everything else
 * Spanish). For pages that serve any URL, such as the 404.
 */
export function localeFromPath(pathname: string): Locale {
  const prefixed = locales.find(
    (locale) =>
      locale !== defaultLocale && (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`))
  );
  return prefixed ?? defaultLocale;
}

export function localizedPath(routeKey: RouteKey, locale: Locale): string {
  return routes[routeKey].paths[locale];
}

function withTrailingSlash(path: string): string {
  const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

export type LocaleAlternates = Record<Locale, string>;

/**
 * Returns the path of the current page in every locale, e.g. `/como-trabajo` →
 * `{ es: '/como-trabajo/', en: '/en/how-i-work/' }`, or `null` when the path is not in the
 * route map (a 404 or a page that has no translation).
 */
export function localeAlternates(currentPath: string): LocaleAlternates | null {
  const path = withTrailingSlash(currentPath);

  for (const [, route] of routeEntries) {
    for (const locale of locales) {
      const base = route.paths[locale];
      if (path === base) {
        return { ...route.paths };
      }
      if (route.hasChildren && path.startsWith(base)) {
        const rest = path.slice(base.length);
        return { es: `${route.paths.es}${rest}`, en: `${route.paths.en}${rest}` };
      }
    }
  }

  return null;
}

/**
 * Returns the path of the same page in `targetLocale`, e.g.
 * `/trabajo/checkpoint` → `/en/work/checkpoint/`. Unknown paths fall back to the target
 * locale's home, which is where the language switch should lead.
 */
export function alternatePath(currentPath: string, targetLocale: Locale): string {
  return localeAlternates(currentPath)?.[targetLocale] ?? routes.home.paths[targetLocale];
}

interface PageUrls {
  canonical: string;
  /** Absolute URL per locale, or `null` when the page has no known translations. */
  alternates: LocaleAlternates | null;
}

/**
 * Absolute canonical and hreflang URLs for a page. Pages outside the route map keep their
 * own path as canonical and get no alternates, so a 404 never claims to be the home page.
 */
export function resolvePageUrls(
  currentPath: string,
  locale: Locale,
  site: URL,
  alternatesOverride?: LocaleAlternates
): PageUrls {
  const paths = alternatesOverride ?? localeAlternates(currentPath);
  const toUrl = (path: string) => new URL(path, site).href;

  return {
    canonical: toUrl(paths?.[locale] ?? withTrailingSlash(currentPath)),
    alternates: paths && { es: toUrl(paths.es), en: toUrl(paths.en) },
  };
}

export function publishedRouteKeys(): RouteKey[] {
  return routeEntries.filter(([, route]) => route.published).map(([key]) => key);
}
