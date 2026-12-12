import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const CHECKPOINT_URL = 'https://checkpoint.cescovalle.com';

const locales = [
  {
    lang: 'es',
    path: '/sobre-mi/',
    heading: 'Hola, soy Francisco.',
    lede: /^Ingeniero en Ciencias de la Computación y desarrollador fullstack/,
    bioTitle: 'Por qué hago esto',
    timelineTitle: 'Trayectoria',
    timeline: [
      ['2019', 'Ciencias de la Computación'],
      ['2020', 'La web'],
      ['2022', 'Desarrollador profesional'],
      ['2024', 'Ingeniero'],
      ['Ahora', 'Proyectos propios y en equipo'],
    ],
    stackTitle: 'Con qué trabajo',
    outsideTitle: 'También escribo sobre videojuegos.',
    outsideLink: 'Ir a Checkpoint',
    cta: '¿Trabajamos juntos?',
    start: '/empezar/',
    placeholders: ['Tu foto', 'Foto de Francisco (pendiente)', 'borrador'],
    nav: { label: 'Principal', link: 'Sobre mí' },
  },
  {
    lang: 'en',
    path: '/en/about/',
    heading: "Hi, I'm Francisco.",
    lede: /^Computer Science engineer and fullstack developer/,
    bioTitle: 'Why I do this',
    timelineTitle: 'Journey',
    timeline: [
      ['2019', 'Computer Science'],
      ['2020', 'The web'],
      ['2022', 'Professional developer'],
      ['2024', 'Engineer'],
      ['Now', 'Personal and team projects'],
    ],
    stackTitle: 'What I work with',
    outsideTitle: 'I also write about video games.',
    outsideLink: 'Go to Checkpoint',
    cta: 'Shall we work together?',
    start: '/en/start/',
    placeholders: ['Your photo', 'Photo of Francisco (pending)', 'draft'],
    nav: { label: 'Main', link: 'About' },
  },
] as const;

for (const locale of locales) {
  test.describe(`about (${locale.lang})`, () => {
    test('renders the hero, bio, stack and CTA', async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);
      await expect(page.getByText(locale.lede)).toBeVisible();

      const bio = page.getByRole('region', { name: locale.bioTitle });
      await expect(bio.getByRole('paragraph')).toHaveCount(3);

      const stack = page.getByRole('region', { name: locale.stackTitle });
      await expect(stack.getByRole('listitem')).toHaveCount(16);
      await expect(stack.getByRole('listitem').first()).toHaveText('Astro');

      const cta = page.getByRole('region', { name: locale.cta });
      await expect(cta.getByRole('link')).toHaveAttribute('href', locale.start);
    });

    test('lists the five timeline stages in order', async ({ page }) => {
      await page.goto(locale.path);

      const timeline = page.getByRole('region', { name: locale.timelineTitle });
      const items = timeline.getByRole('listitem');
      await expect(items).toHaveCount(5);
      await expect(items).toHaveText(
        locale.timeline.map(([when, title]) => new RegExp(`^${when}\\s*${title}`))
      );
      await expect(timeline.getByRole('heading', { level: 3 })).toHaveText(
        locale.timeline.map(([, title]) => title)
      );
    });

    test('links the Outside of code card to Checkpoint in the same tab', async ({ page }) => {
      await page.goto(locale.path);

      const card = page.getByRole('region', { name: locale.outsideTitle });
      const link = card.getByRole('link', { name: locale.outsideLink, exact: true });
      await expect(link).toHaveAttribute('href', CHECKPOINT_URL);
      await expect(link).not.toHaveAttribute('target', /.+/);
      await expect(card.getByRole('link')).toHaveCount(1);
    });

    test('ships no placeholder or draft text in the production build', async ({ page }) => {
      await page.goto(locale.path);

      const main = page.getByRole('main');
      for (const text of locale.placeholders) {
        await expect(main.getByText(text, { exact: true })).toHaveCount(0);
      }
      await expect(page.locator('[data-draft-note]')).toHaveCount(0);
      // Without a configured photo the portrait is only a decorative glow.
      await expect(page.locator('[data-portrait]')).toHaveAttribute('aria-hidden', 'true');
      await expect(page.locator('[data-portrait] img')).toHaveCount(0);
    });

    test('marks About as the current page in the header', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(locale.path);

      await expect(
        page
          .getByRole('navigation', { name: locale.nav.label })
          .getByRole('link', { name: locale.nav.link, exact: true })
      ).toHaveAttribute('aria-current', 'page');
    });
  });
}

test.describe('timeline under reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });

  test('shows every stage active and the line full', async ({ page }) => {
    await page.goto('/sobre-mi/');

    await expect(page.locator('[data-timeline-item][data-active]')).toHaveCount(5);
    await expect(page.locator('[data-timeline-fill]')).not.toHaveAttribute('style', /transform/);
  });
});

test.describe('timeline with motion', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });

  test('lights up stages as they cross the viewport', async ({ page }) => {
    await page.goto('/sobre-mi/');
    // GSAP owns the line once motion runs.
    await expect(page.locator('[data-timeline-fill]')).toHaveAttribute('style', /transform/);
    await expect(page.locator('[data-timeline-item][data-active]')).toHaveCount(0);

    const third = page.locator('[data-timeline-item]').nth(2);
    await third.evaluate((item) => {
      const top = item.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight * 0.5 });
    });

    await expect(third).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-timeline-item][data-active]')).toHaveCount(3);
  });
});

test('lists About in the sitemap', async ({ request }) => {
  const body = await (await request.get('/sitemap.xml')).text();

  expect(body).toContain('<loc>https://cescovalle.com/sobre-mi/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/en/about/</loc>');
});

test('has no horizontal overflow on a 375px phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/sobre-mi/');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`about accessibility (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });

    for (const { path } of locales) {
      test(`${path} has no axe violations`, async ({ page }) => {
        await page.goto(path);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(results.violations).toEqual([]);
      });
    }
  });
}
