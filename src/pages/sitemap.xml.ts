import { locales } from '@/i18n/messages';
import { localizedPath, publishedRouteKeys } from '@/i18n/routes';

import type { APIRoute } from 'astro';

const sitemapNamespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const xhtmlNamespace = 'http://www.w3.org/1999/xhtml';

export const GET: APIRoute = ({ site }) => {
  if (!site) return new Response('Not found', { status: 404 });

  const entries = publishedRouteKeys().flatMap((routeKey) => {
    const alternates = [
      ...locales.map(
        (locale) =>
          `<xhtml:link rel="alternate" hreflang="${locale}" href="${new URL(localizedPath(routeKey, locale), site).href}" />`
      ),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(localizedPath(routeKey, 'es'), site).href}" />`,
    ].join('');

    return locales.map(
      (locale) =>
        `<url><loc>${new URL(localizedPath(routeKey, locale), site).href}</loc>${alternates}</url>`
    );
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="${sitemapNamespace}" xmlns:xhtml="${xhtmlNamespace}">${entries.join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
