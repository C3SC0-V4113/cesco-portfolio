import { readdirSync } from 'node:fs';
import path from 'node:path';

import { locales, type Locale } from '../../../src/i18n/messages';
import { publishedRouteKeys, routes } from '../../../src/i18n/routes';

export interface SitePage {
  /** Short, unique name for test titles, e.g. `how` or `case:lumen`. */
  name: string;
  locale: Locale;
  path: string;
  /** The same page in every locale. */
  alternates: Record<Locale, string>;
}

const projectsDir = path.resolve(import.meta.dirname, '../../../src/content/projects/es');

/** Case-study slugs, read from the Spanish MDX files (a unit test keeps both locales in step). */
export const caseSlugs = readdirSync(projectsDir)
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => file.replace(/\.mdx$/, ''))
  .sort();

function pagesFor(name: string, alternates: Record<Locale, string>): SitePage[] {
  return locales.map((locale) => ({ name, locale, path: alternates[locale], alternates }));
}

/** Every published page in both locales: the route map, then each case study. */
export const sitePages: SitePage[] = [
  ...publishedRouteKeys().flatMap((key) => pagesFor(key, { ...routes[key].paths })),
  ...caseSlugs.flatMap((slug) =>
    pagesFor(`case:${slug}`, {
      es: `${routes.work.paths.es}${slug}/`,
      en: `${routes.work.paths.en}${slug}/`,
    })
  ),
];

/** Paths that do not exist, one per locale, served by the 404 page. */
export const missingPages: Record<Locale, string> = {
  es: '/esta-pagina-no-existe/',
  en: '/en/this-page-does-not-exist/',
};

export const SITE_URL = 'https://cescovalle.com';
