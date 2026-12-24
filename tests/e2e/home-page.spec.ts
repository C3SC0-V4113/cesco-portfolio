import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';

/**
 * Resolves a colour token the way `element` sees it: a dark band re-resolves
 * every token, so expected colours are read in place instead of hard-coded.
 */
async function tokenColor(element: Locator, token: string): Promise<string> {
  return element.evaluate((node, name) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    node.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

const locales = [
  {
    path: '/',
    lang: 'es',
    heading: 'Sitios y sistemas que se ven bien y no fallan.',
    start: { name: 'Empezar un proyecto', href: '/empezar/' },
    work: { name: 'Ver mi trabajo', href: '/trabajo/' },
    steps: ['Entender', 'Proponer', 'Construir', 'Acompañar'],
    howTitle: /Cada proyecto es distinto/,
  },
  {
    path: '/en/',
    lang: 'en',
    heading: "Sites and systems that look good and don't break.",
    start: { name: 'Start a project', href: '/en/start/' },
    work: { name: 'See my work', href: '/en/work/' },
    steps: ['Understand', 'Propose', 'Build', 'Support'],
    howTitle: /Every project is different/,
  },
] as const;

for (const locale of locales) {
  test.describe(`home page (${locale.lang})`, () => {
    test('shows the hero headline and both calls to action', async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);

      const hero = page.getByRole('region', { name: locale.heading });
      const start = hero.getByRole('link', { name: locale.start.name });
      const work = hero.getByRole('link', { name: locale.work.name });
      await expect(start).toBeVisible();
      await expect(work).toBeVisible();
      await expect(start).toHaveAttribute('href', locale.start.href);
      await expect(work).toHaveAttribute('href', locale.work.href);
    });

    test('links the featured cases to localized case pages', async ({ page }) => {
      await page.goto(locale.path);

      const firstCase = page.getByRole('link', { name: 'Checkpoint', exact: true });
      await expect(firstCase).toHaveAttribute('href', `${locale.work.href}checkpoint/`);
      await expect(
        page.getByText(locale.lang === 'es' ? 'Proyecto propio' : 'Personal project').first()
      ).toBeVisible();
    });

    test('lists the four how-I-work steps in order', async ({ page }) => {
      await page.goto(locale.path);

      const band = page.getByRole('region', { name: locale.howTitle });
      await expect(band.getByRole('listitem')).toHaveCount(4);
      await expect(band.getByRole('heading', { level: 3 })).toHaveText([...locale.steps]);
    });

    test('closes with the CTA band pointing to the start page', async ({ page }) => {
      await page.goto(locale.path);

      const band = page.locator('[data-scroll="open"]');
      await expect(band.getByRole('heading', { level: 2 })).toBeVisible();
      await expect(band.getByRole('link')).toHaveAttribute('href', locale.start.href);
    });
  });
}

test.describe('how band under reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });

  test('hides the number track and keeps every step readable', async ({ page }) => {
    await page.goto('/');

    const band = page.locator('[data-how]');
    await band.scrollIntoViewIfNeeded();
    await expect(band).not.toHaveAttribute('data-live');
    await expect(page.locator('[data-how-number]')).toBeHidden();

    const stepTitles = band.getByRole('heading', { level: 3 });
    await expect(stepTitles).toHaveCount(4);
    const foreground = await tokenColor(band, '--foreground');
    for (const title of await stepTitles.all()) {
      await expect(title).toBeVisible();
      // Full-strength band text, not the dimmed inactive colour.
      await expect(title).toHaveCSS('color', foreground);
    }
  });
});

test.describe('how band with motion', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });

  test('shows the number track and marks a current step', async ({ page }) => {
    await page.goto('/');

    const band = page.locator('[data-how]');
    await expect(band).toHaveAttribute('data-live', '');
    await expect(page.locator('[data-how-number]')).toBeVisible();
    await expect(band.locator('[data-how-step][data-active]')).toHaveCount(1);
    // The current step reads at full strength; the others are dimmed.
    await expect(band.locator('[data-how-step][data-active] h3')).toHaveCSS(
      'color',
      await tokenColor(band, '--foreground')
    );
    await expect(band.locator('[data-how-step]:not([data-active]) h3').first()).toHaveCSS(
      'color',
      await tokenColor(band, '--muted-foreground')
    );
  });

  test('rebuilds the band after a ClientRouter navigation', async ({ page }) => {
    await page.goto('/en/');
    await expect(page.locator('[data-how]')).toHaveAttribute('data-live', '');
    // A full page load would drop this marker; a client-side swap keeps it.
    await page.evaluate(() => {
      (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker = true;
    });

    await page
      .getByRole('group', { name: 'Language' })
      .getByRole('link', { name: /Español/ })
      .click();

    await expect(page).toHaveURL((url) => url.pathname === '/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('[data-how][data-live]')).toHaveCount(1);
    await expect(page.locator('[data-how-step][data-active]')).toHaveCount(1);
    const marker = await page.evaluate(
      () => (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker
    );
    expect(marker).toBe(true);
  });
});

test('outlines the focused hero CTA in the band ring colour', async ({ page }) => {
  await page.goto('/');

  const hero = page.getByRole('region', { name: locales[0].heading });
  const cta = hero.getByRole('link', { name: locales[0].start.name });
  await cta.focus();

  await expect(cta).toBeFocused();
  // The hero is a class="dark" band, so --ring is the light cobalt there.
  await expect(cta).toHaveCSS('outline-style', 'solid');
  await expect(cta).toHaveCSS('outline-color', await tokenColor(hero, '--ring'));
});

test('outlines the focused CTA band button in the band foreground', async ({ page }) => {
  await page.goto('/');

  const band = page.locator('[data-scroll="open"]');
  const action = band.getByRole('link');
  await action.focus();

  await expect(action).toBeFocused();
  // The cobalt ring would vanish on the cobalt band; the band rescopes it.
  await expect(action).toHaveCSS('outline-color', await tokenColor(band, '--primary-foreground'));
});

test('has no horizontal overflow on a 375px phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`accessibility (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });

    for (const path of ['/', '/en/']) {
      test(`${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('html')).toHaveClass(
          colorScheme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/
        );

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(results.violations).toEqual([]);
      });
    }
  });
}
