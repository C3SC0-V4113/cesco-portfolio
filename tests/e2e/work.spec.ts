import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const locales = [
  {
    lang: 'es',
    index: '/trabajo/',
    case: '/trabajo/checkpoint/',
    heading: 'Lo que he construido.',
    caseHeading: 'Un blog con su propio gestor, hecho para no fallar',
    chapters: ['Problema', 'Decisiones', 'Seguridad', 'Pruebas', 'Resultado'],
    chaptersNav: 'Capítulos del caso',
    count: /4\s+proyectos\s+·\s+1\s+en desarrollo/,
  },
  {
    lang: 'en',
    index: '/en/work/',
    case: '/en/work/checkpoint/',
    heading: "What I've built.",
    caseHeading: 'A blog with its own CMS, built not to break',
    chapters: ['Problem', 'Decisions', 'Security', 'Testing', 'Outcome'],
    chaptersNav: 'Case chapters',
    count: /4\s+projects\s+·\s+1\s+in progress/,
  },
] as const;

for (const locale of locales) {
  test.describe(`work (${locale.lang})`, () => {
    test('lists the projects with links to their case pages', async ({ page }) => {
      await page.goto(locale.index);

      await expect(page.locator('html')).toHaveAttribute('lang', locale.lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.heading);
      await expect(page.locator('[data-project-count]')).toHaveText(locale.count);
      await expect(page.getByRole('link', { name: 'Checkpoint', exact: true })).toHaveAttribute(
        'href',
        locale.case
      );
    });

    test('renders the case with its chapters in order', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(locale.case);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(locale.caseHeading);
      const nav = page.getByRole('navigation', { name: locale.chaptersNav });
      await expect(nav.getByRole('link')).toHaveText(
        locale.chapters.map((title, index) => new RegExp(`0${index + 1}\\s*${title}`))
      );
      for (const title of locale.chapters) {
        await expect(page.getByRole('region', { name: title })).toBeVisible();
      }
    });
  });
}

const cases = [
  {
    slug: 'checkpoint',
    title: 'Checkpoint',
    heading: 'Un blog con su propio gestor, hecho para no fallar',
    chapters: ['Problema', 'Decisiones', 'Seguridad', 'Pruebas', 'Resultado'],
  },
  {
    slug: 'cesco-ui',
    title: 'Cesco UI',
    heading: 'Componentes que se instalan en la base que ya usas',
    chapters: ['Problema', 'Decisiones', 'Tres bases', 'Pruebas', 'Resultado'],
  },
  {
    slug: 'where-is-the-focus',
    title: 'Dónde está el foco',
    heading: 'El foco visible, tratado como diseño',
    chapters: ['Problema', 'Decisiones', 'Accesibilidad', 'Pruebas', 'Resultado'],
  },
  {
    slug: 'lumen',
    title: 'Lumen',
    heading: 'Los cimientos del sitio de un estudio independiente',
    chapters: ['Problema', 'Decisiones', 'Arquitectura', 'Pruebas', 'Resultado'],
  },
] as const;

/** The next-case button reads "Ver proyecto" plus the project name for screen readers. */
function nextAction(title: string): RegExp {
  return new RegExp(`^Ver proyecto\\W*${title}$`);
}

test.describe('case pages', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const [index, item] of cases.entries()) {
    const next = cases[(index + 1) % cases.length];

    test(`${item.slug} renders its chapters and points to ${next.slug}`, async ({ page }) => {
      await page.goto(`/trabajo/${item.slug}/`);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.heading);
      const nav = page.getByRole('navigation', { name: 'Capítulos del caso' });
      await expect(nav.getByRole('link')).toHaveText(
        item.chapters.map((title, chapter) => new RegExp(`0${chapter + 1}\\s*${title}`))
      );
      for (const title of item.chapters) {
        await expect(page.getByRole('region', { name: title })).toBeVisible();
      }

      const band = page.getByRole('region', { name: 'Siguiente proyecto' });
      await expect(band).toContainText(next.title);
      await expect(band.getByRole('link', { name: nextAction(next.title) })).toHaveAttribute(
        'href',
        `/trabajo/${next.slug}/`
      );
    });
  }

  test('the next-project chain visits every case and loops back to the first', async ({ page }) => {
    await page.goto(`/trabajo/${cases[0].slug}/`);

    for (const step of [...cases.slice(1), cases[0]]) {
      await page
        .getByRole('region', { name: 'Siguiente proyecto' })
        .getByRole('link', { name: nextAction(step.title) })
        .click();
      await expect(page).toHaveURL((url) => url.pathname === `/trabajo/${step.slug}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(step.heading);
    }
  });

  test('marks the in-progress case and links its staging site', async ({ page }) => {
    await page.goto('/trabajo/lumen/');

    await expect(page.locator('header').getByText('En desarrollo')).toBeVisible();
    await expect(page.getByRole('link', { name: /Sitio/ })).toHaveAttribute(
      'href',
      'https://lumen-staging.cescovalledev.workers.dev'
    );
  });
});

test('the language switch maps the case page to its translation', async ({ page }) => {
  await page.goto('/trabajo/checkpoint/');

  await page.getByRole('group', { name: 'Idioma' }).getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL((url) => url.pathname === '/en/work/checkpoint/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page
    .getByRole('group', { name: 'Language' })
    .getByRole('link', { name: 'Español' })
    .click();
  await expect(page).toHaveURL((url) => url.pathname === '/trabajo/checkpoint/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
});

test('the header marks Work as the current page only on the work index', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const work = page
    .getByRole('navigation', { name: 'Principal' })
    .getByRole('link', { name: 'Trabajo', exact: true });

  await page.goto('/trabajo/');
  await expect(work).toHaveAttribute('aria-current', 'page');

  await page.goto('/trabajo/checkpoint/');
  await expect(work).toHaveAttribute('aria-current', 'true');
  await expect(
    page.getByRole('navigation', { name: 'Ruta' }).locator('[aria-current="page"]')
  ).toHaveText('Checkpoint');
});

test('a work card opens its case page', async ({ page }) => {
  await page.goto('/trabajo/');

  await page.getByRole('link', { name: 'Checkpoint', exact: true }).click();

  await expect(page).toHaveURL((url) => url.pathname === '/trabajo/checkpoint/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test.describe('chapters nav', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('marks the chapter being read after scrolling', async ({ page }) => {
    await page.goto('/trabajo/checkpoint/');
    const nav = page.getByRole('navigation', { name: 'Capítulos del caso' });

    await page.locator('#ch-3').evaluate((section) => {
      window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY + 10 });
    });

    await expect(nav.getByRole('link', { name: /Seguridad/ })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await expect(nav.locator('[aria-current="true"]')).toHaveCount(1);
  });

  test('jumps to a chapter on click', async ({ page }) => {
    await page.goto('/trabajo/checkpoint/');
    const nav = page.getByRole('navigation', { name: 'Capítulos del caso' });

    await nav.getByRole('link', { name: /Pruebas/ }).click();

    await expect(page).toHaveURL(/#ch-4$/);
    await expect(page.getByRole('region', { name: 'Pruebas' })).toBeInViewport();
    await expect(nav.getByRole('link', { name: /Pruebas/ })).toHaveAttribute(
      'aria-current',
      'true'
    );
  });
});

test.describe('work deck under reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('rests in its fan without animating', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/trabajo/');

    await expect(page.locator('html')).not.toHaveAttribute('data-motion-pending');
    const enters = page.locator('[data-deck-enter]');
    await expect(enters).toHaveCount(3);
    for (const enter of await enters.all()) {
      await expect(enter).toBeVisible();
      await expect(enter).not.toHaveAttribute('style', /transform|opacity/);
    }
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('work deck with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('deals the cards in with GSAP', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/trabajo/');

    await expect(page.locator('html')).not.toHaveAttribute('data-motion-pending');
    for (const enter of await page.locator('[data-deck-enter]').all()) {
      await expect(enter).toHaveAttribute('style', /opacity/);
      await expect(enter).toHaveCSS('opacity', '1');
    }
  });
});

test('lists the case pages in the sitemap', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  const body = await response.text();

  expect(body).toContain('<loc>https://cescovalle.com/trabajo/checkpoint/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/en/work/checkpoint/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/trabajo/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/trabajo/lumen/</loc>');
  expect(body).toContain('<loc>https://cescovalle.com/en/work/where-is-the-focus/</loc>');
});

for (const path of ['/trabajo/', ...cases.map((item) => `/trabajo/${item.slug}/`)]) {
  test(`${path} has no horizontal overflow on a 375px phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBe(0);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`case screenshot (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });
    // The light capture comes first; the one for the other theme is hidden.
    const shown = colorScheme === 'light' ? 0 : 1;

    test('shows the capture of the site theme inside the dark band', async ({ page }) => {
      await page.goto('/trabajo/checkpoint/');

      const captures = page.locator('[data-case-shot] img');
      await expect(captures).toHaveCount(2);
      await expect(captures.nth(shown)).toBeVisible();
      await expect(captures.nth(1 - shown)).toBeHidden();
    });
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`work accessibility (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: 'reduce' });

    const paths = [
      '/trabajo/',
      '/en/work/',
      ...cases.flatMap((item) => [`/trabajo/${item.slug}/`, `/en/work/${item.slug}/`]),
    ];

    for (const path of paths) {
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
