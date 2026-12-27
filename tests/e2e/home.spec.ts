import { expect, test } from '@playwright/test';

const locales = [
  { path: '/', lang: 'es', heading: /Sitios y sistemas/, other: '/en/' },
  { path: '/en/', lang: 'en', heading: /Sites and systems/, other: '/' },
] as const;

for (const locale of locales) {
  test.describe(`home (${locale.lang})`, () => {
    test('renders with the right language and heading', async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);
    });

    test('declares canonical and hreflang alternates', async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://cescovalle.com${locale.path}`
      );
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute(
        'href',
        'https://cescovalle.com/'
      );
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        'href',
        'https://cescovalle.com/en/'
      );
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        'https://cescovalle.com/'
      );
    });
  });
}

test('the language switch opens the translated page', async ({ page }) => {
  await page.goto('/');

  const languages = page.getByRole('group', { name: 'Idioma' });
  await expect(languages.getByRole('link', { name: 'Español' })).toHaveAttribute(
    'aria-current',
    'true'
  );

  await languages.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL((url) => url.pathname === '/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page
    .getByRole('group', { name: 'Language' })
    .getByRole('link', { name: 'Español' })
    .click();

  await expect(page).toHaveURL((url) => url.pathname === '/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('names each language link with its visible code first', async ({ page }) => {
  await page.goto('/');

  const languages = page.getByRole('group', { name: 'Idioma' });
  // Label in name (WCAG 2.5.3): speech users can say the code they see.
  await expect(languages.getByRole('link', { name: /^es – Español$/i })).toBeVisible();
  await expect(languages.getByRole('link', { name: /^en – English$/i })).toBeVisible();
});

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skipLink).toBeFocused();

  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/#main$/);
  await expect(page.getByRole('main')).toBeFocused();
});

test.describe('header navigation', () => {
  test('shows the section links on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(nav.getByRole('link', { name: 'Trabajo', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Cómo trabajo' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Sobre mí' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Español' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Empezar un proyecto' })).toBeVisible();
  });

  test('gives the CTA and theme toggle 44px targets', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Principal' });
    const cta = await nav.getByRole('link', { name: 'Empezar un proyecto' }).boundingBox();
    const toggle = await nav.getByRole('button', { name: /Cambiar a tema/ }).boundingBox();

    // Firefox reports sub-pixel sizes (44.00006), so compare to the nearest pixel.
    expect(cta?.height).toBeCloseTo(44, 0);
    expect(toggle?.height).toBeCloseTo(44, 0);
    expect(toggle?.width).toBeCloseTo(44, 0);
  });

  test('keeps only the essentials on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(nav.getByRole('link', { name: 'Trabajo', exact: true })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Cómo trabajo' })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Sobre mí' })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'Español' })).toBeHidden();
    await expect(nav.getByRole('link', { name: 'English' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Empezar un proyecto' })).toBeVisible();
  });
});
