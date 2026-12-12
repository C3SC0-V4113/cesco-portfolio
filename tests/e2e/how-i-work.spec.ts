import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const locales = [
  {
    lang: 'es',
    path: '/como-trabajo/',
    heading: 'Un proceso claro, de la primera llamada a lo que viene después.',
    phases: ['Entender', 'Proponer', 'Construir', 'Acompañar'],
    faqTitle: 'Preguntas frecuentes',
    questions: [
      '¿Cuánto cuesta?',
      '¿Cuánto tarda?',
      'Ya tengo un sitio o un sistema. ¿Puedes trabajar sobre él?',
      '¿Cuándo trabajas en mi proyecto?',
      '¿Qué pasa después de publicar?',
    ],
    firstAnswer: /Depende de lo que necesites/,
    cta: '¿Empezamos por entender tu proyecto?',
    start: '/empezar/',
    nav: { label: 'Principal', link: 'Cómo trabajo' },
  },
  {
    lang: 'en',
    path: '/en/how-i-work/',
    heading: 'A clear process, from the first call to what comes after.',
    phases: ['Understand', 'Propose', 'Build', 'Support'],
    faqTitle: 'Frequently asked questions',
    questions: [
      'How much does it cost?',
      'How long does it take?',
      'I already have a site or a system. Can you work on it?',
      'When do you work on my project?',
      'What happens after launch?',
    ],
    firstAnswer: /It depends on what you need/,
    cta: 'Shall we start by understanding your project?',
    start: '/en/start/',
    nav: { label: 'Main', link: 'How I work' },
  },
] as const;

/** The FAQ is a `client:visible` island; Astro drops `ssr` once it has hydrated. */
async function waitForFaq(page: Page) {
  const island = page
    .locator('astro-island')
    .filter({ has: page.locator('[data-slot=accordion]') });
  await island.scrollIntoViewIfNeeded();
  await expect(island).not.toHaveAttribute('ssr');
}

for (const locale of locales) {
  test.describe(`how I work (${locale.lang})`, () => {
    test('renders the hero, the four phases in order and the CTA', async ({ page }) => {
      await page.goto(locale.path);

      await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);

      const phases = page.locator('[data-phase]');
      await expect(phases).toHaveCount(4);
      await expect(phases.getByRole('heading', { level: 3 })).toHaveText(
        locale.phases.map((title, index) => new RegExp(`0${index + 1}\\s*${title}$`))
      );

      const cta = page.getByRole('region', { name: locale.cta });
      await expect(cta.getByRole('link')).toHaveAttribute('href', locale.start);
    });

    test('lists every FAQ question in order', async ({ page }) => {
      await page.goto(locale.path);

      const faq = page.getByRole('region', { name: locale.faqTitle });
      await expect(faq.getByRole('button')).toHaveText([...locale.questions]);
      for (const button of await faq.getByRole('button').all()) {
        await expect(button).toHaveAttribute('aria-expanded', 'false');
      }
    });

    test('marks How I work as the current page in the header', async ({ page }) => {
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

test.describe('FAQ accordion', () => {
  test('opens with Enter and closes with Space from the keyboard', async ({ page }) => {
    await page.goto('/como-trabajo/');
    await waitForFaq(page);

    const trigger = page.getByRole('button', { name: '¿Cuánto cuesta?' });
    await trigger.focus();

    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText(locales[0].firstAnswer)).toBeVisible();

    await page.keyboard.press('Space');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByText(locales[0].firstAnswer)).toBeHidden();
  });

  test('opens with Space and points the trigger at its panel', async ({ page }) => {
    await page.goto('/en/how-i-work/');
    await waitForFaq(page);

    const trigger = page.getByRole('button', { name: 'When do you work on my project?' });
    await trigger.focus();
    await page.keyboard.press('Space');

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const panel = page.locator('[data-slot=accordion-content]').filter({
      hasText: 'outside my working hours',
    });
    await expect(panel).toBeVisible();
    await expect(trigger).toHaveAttribute(
      'aria-controls',
      (await panel.evaluate((el) => el.id)) || 'missing'
    );
  });
});

test.describe('phases under reduced motion', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });

  test('shows every phase active and the rail full', async ({ page }) => {
    await page.goto('/como-trabajo/');

    await expect(page.locator('[data-phase][data-active]')).toHaveCount(4);
    await expect(page.locator('[data-phases-rail-fill]')).not.toHaveAttribute('style', /transform/);
  });
});

test.describe('phases with motion', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 800 } });

  test('activates the phase crossing the middle of the viewport', async ({ page }) => {
    await page.goto('/como-trabajo/');
    // GSAP owns the rail once motion runs.
    await expect(page.locator('[data-phases-rail-fill]')).toHaveAttribute('style', /transform/);

    const third = page.locator('[data-phase]').nth(2);
    await third.evaluate((phase) => {
      const top = phase.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top - window.innerHeight * 0.5 });
    });

    await expect(third).toHaveAttribute('data-active', '');
    await expect(page.locator('[data-phase][data-active]')).toHaveCount(1);
  });
});

test('lists How I work in the sitemap', async ({ request }) => {
  const body = await (await request.get('/sitemap.xml')).text();

  expect(body).toContain('<loc>https://cescovalle.com/como-trabajo/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/en/how-i-work/</loc>');
});

test('has no horizontal overflow on a 375px phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/como-trabajo/');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBe(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`how I work accessibility (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });

    for (const { path } of locales) {
      test(`${path} has no axe violations, with an answer open`, async ({ page }) => {
        await page.goto(path);
        await waitForFaq(page);
        await page.getByRole('button').filter({ hasText: /\?$/ }).first().click();

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();

        expect(results.violations).toEqual([]);
      });
    }
  });
}
