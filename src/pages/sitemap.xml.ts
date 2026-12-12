import { getProjects } from '@/features/work/server/projects';
import { projectPath, projectSlug } from '@/features/work/shared/projects';
import { locales } from '@/i18n/messages';
import { localizedPath, publishedRouteKeys, type LocaleAlternates } from '@/i18n/routes';

import type { APIRoute } from 'astro';

const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const xhtmlNamespace = 'http://www.w3.org/1999/xhtml';

/** Published routes, then every case page (a slug exists in both locales). */
async function sitemapPages(): Promise<LocaleAlternates[]> {
  const routePages = publishedRouteKeys().map((routeKey) => ({
    es: localizedPath(routeKey, 'es'),
    en: localizedPath(routeKey, 'en'),
  }));
  const casePages = publishedRouteKeys().includes('work')
    ? (await getProjects('es')).map((project) => {
        const slug = projectSlug(project);
        return { es: projectPath('es', slug), en: projectPath('en', slug) };
      })
    : [];
  return [...routePages, ...casePages];
}

export const GET: APIRoute = async ({ site }) => {
  if (!site) return new Response('Not found', { status: 404 });

  const entries = (await sitemapPages()).flatMap((paths) => {
    const alternates = [
      ...locales.map(
        (locale) =>
          `<xhtml:link rel="alternate" hreflang="${locale}" href="${new URL(paths[locale], site).href}" />`
      ),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(paths.es, site).href}" />`,
    ].join('');

    return locales.map(
      (locale) => `<url><loc>${new URL(paths[locale], site).href}</loc>${alternates}</url>`
    );
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="${sitemapNamespace}" xmlns:xhtml="${xhtmlNamespace}">${entries.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
