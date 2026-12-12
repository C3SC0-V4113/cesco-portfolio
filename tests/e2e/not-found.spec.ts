import { expect, test } from '@playwright/test';

import { missingPages } from './support/site-pages';

const locales = [
  {
    lang: 'es',
    path: missingPages.es,
    title: 'Página no encontrada · Francisco Valle',
    heading: 'Esta página no existe.',
    home: { name: 'Volver al inicio', href: '/' },
    work: { name: 'Ver mi trabajo', href: '/trabajo/' },
    switchTo: { name: /English/, href: '/en/' },
  },
  {
    lang: 'en',
    path: missingPages.en,
    title: 'Page not found · Francisco Valle',
    heading: "This page doesn't exist.",
    home: { name: 'Back to home', href: '/en/' },
    work: { name: 'See my work', href: '/en/work/' },
    switchTo: { name: /Español/, href: '/' },
  },
] as const;

for (const locale of locales) {
  test.describe(`404 page (${locale.lang})`, () => {
    test('answers 404 in the language of the path', async ({ page }) => {
      const response = await page.goto(locale.path);

      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
      await expect(page).toHaveTitle(locale.title);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);
    });

    test('leads back home and to the work', async ({ page }) => {
      await page.goto(locale.path);

      const main = page.getByRole('main');
      await expect(main.getByRole('link', { name: locale.home.name })).toHaveAttribute(
        'href',
        locale.home.href
      );
      await expect(main.getByRole('link', { name: locale.work.name })).toHaveAttribute(
        'href',
        locale.work.href
      );
    });

    test("switches language to the other locale's home", async ({ page }) => {
      await page.goto(locale.path);

      const languages = page.getByRole('group', { name: /Idioma|Language/ });
      await expect(languages.getByRole('link', { name: locale.switchTo.name })).toHaveAttribute(
        'href',
        locale.switchTo.href
      );
    });
  });
}

test('the 404 page fits a phone without sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(missingPages.es);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});

test('keeps the decorative 404 clear of the links on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(missingPages.en);

  const deco = await page.locator('[data-deco]').boundingBox();
  const work = await page
    .getByRole('main')
    .getByRole('link', { name: 'See my work' })
    .boundingBox();
  // The glyphs start about a fifth of the way down the line box.
  expect(work!.y + work!.height).toBeLessThan(deco!.y + deco!.height * 0.2);
});
