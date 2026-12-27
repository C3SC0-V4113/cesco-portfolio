import { expect, test, type Page } from '@playwright/test';

import { MOTION_PENDING_TIMEOUT_MS } from '../../src/lib/motion/constants';

const PENDING = 'data-motion-pending';
const SMOOTH = 'data-smooth-scroll';

function headline(page: Page) {
  return page.getByRole('heading', { level: 1 });
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('shows the headline at once and never holds it back', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveAttribute(PENDING);
    await expect(headline(page)).toBeVisible();
    await expect(page.locator('[data-motion-lede]')).toBeVisible();
    await expect(page.locator('[data-hero-mark]')).toBeVisible();
    // No smoothing: initSmoothScroll marks <html> only while Lenis runs.
    await expect(page.locator('html')).not.toHaveAttribute(SMOOTH);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('renders every line in its final place', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveAttribute(PENDING);
    await expect(headline(page)).toBeVisible();
    await expect(page.locator('[data-motion-lede]')).toBeVisible();
    await expect(page.locator('[data-hero-mark]')).toBeVisible();
  });
});

test.describe('with motion allowed', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('holds the home mark and glow hidden while motion is pending', async ({ page }) => {
    await page.goto('/');
    const mark = page.locator('[data-hero-mark]');
    const glow = page.locator('[data-stage-glow]');
    await expect(mark).toBeVisible();

    await page.locator('html').evaluate((html) => html.setAttribute('data-motion-pending', ''));
    await expect(mark).toHaveCSS('visibility', 'hidden');
    await expect(glow).toHaveCSS('visibility', 'hidden');

    await page.locator('html').evaluate((html) => html.removeAttribute('data-motion-pending'));
    await expect(mark).toBeVisible();
    await expect(glow).toHaveCSS('visibility', 'visible');
  });

  test('turns the home mark into its resting pose with GSAP', async ({ page }) => {
    await page.goto('/');

    // initHeroMark tweens the intro wrapper; GSAP leaves its inline transform behind.
    await expect(page.locator('[data-mark-intro]')).toHaveAttribute('style', /transform/);
  });

  test('holds the page until the motion module releases the guard', async ({ page }) => {
    // Swallow the head bootstrap's safety timeout and log every change of the
    // guard, so only buildPageMotion() can be what removes it.
    await page.addInitScript(
      ({ attribute, timeout }) => {
        const log: string[] = [];
        const record = () =>
          log.push(document.documentElement.hasAttribute(attribute) ? 'held' : 'released');
        Object.assign(window, { guardLog: log, fallbackSkipped: false });
        const setTimeoutOriginal = window.setTimeout.bind(window);
        window.setTimeout = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) => {
          if (delay === timeout) {
            Object.assign(window, { fallbackSkipped: true });
            return 0;
          }
          return setTimeoutOriginal(handler, delay, ...rest);
        }) as typeof window.setTimeout;
        new MutationObserver(record).observe(document, {
          attributes: true,
          attributeFilter: [attribute],
          subtree: true,
        });
      },
      { attribute: PENDING, timeout: MOTION_PENDING_TIMEOUT_MS }
    );

    await page.goto('/');

    await expect(page.locator('html')).not.toHaveAttribute(PENDING);
    const { log, skipped } = await page.evaluate(() => {
      const state = window as Window & { guardLog?: string[]; fallbackSkipped?: boolean };
      return { log: state.guardLog ?? [], skipped: state.fallbackSkipped };
    });
    expect(skipped).toBe(true);
    expect(log).toEqual(['held', 'released']);
  });

  test('plays the entrance and releases the pending guard', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveAttribute(PENDING);
    await expect(headline(page)).toBeVisible();
    // The mark holds with the headline and is released with it.
    await expect(page.locator('[data-hero-mark]')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute(SMOOTH);
    // GSAP drove every headline line (it leaves its inline transform behind)
    // and each one ends back at rest inside its mask. Section headings further
    // down wait for their scroll reveal, so they are not checked here.
    for (const line of await headline(page).locator('[data-mask-inner]').all()) {
      await expect(line).toHaveAttribute('style', /transform/);
      await expect(line).toHaveCSS('transform', /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
    }
    await expect(page.locator('[data-motion-lede]')).toHaveAttribute('style', /opacity/);
  });

  test('drops smoothing and motion when the preference switches to reduce', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute(SMOOTH);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    await expect(page.locator('html')).not.toHaveAttribute(SMOOTH);
    for (const line of await page.locator('[data-mask-inner]').all()) {
      await expect(line).toHaveCSS('transform', 'none');
    }
    await expect(headline(page)).toBeVisible();
  });

  test('keeps working across ClientRouter navigations between locales', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });

    await page.goto('/');
    // A full page load would drop this marker; a client-side swap keeps it.
    await page.evaluate(() => {
      (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker = true;
    });

    await page
      .getByRole('group', { name: 'Idioma' })
      .getByRole('link', { name: 'English' })
      .click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(headline(page)).toHaveText(/Sites and systems/);
    await expect(headline(page)).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute(PENDING);
    await expect(page.locator('html')).toHaveAttribute(SMOOTH);

    await page
      .getByRole('group', { name: 'Language' })
      .getByRole('link', { name: 'Español' })
      .click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(headline(page)).toBeVisible();
    await expect(page.locator('html')).not.toHaveAttribute(PENDING);

    const marker = await page.evaluate(
      () => (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker
    );
    expect(marker).toBe(true);
    expect(errors).toEqual([]);
  });
});

test.describe('theme across navigations', () => {
  test.use({ colorScheme: 'light' });

  test('keeps the chosen theme after a client-side navigation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Cambiar a tema oscuro' }).click();
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);

    // Forget the stored choice and mark the window: a full reload would come
    // back light (system preference) and without the marker, so only
    // keepThemeAcrossNavigations() on a ClientRouter swap can pass this.
    await page.evaluate(() => {
      localStorage.removeItem('cesco-theme');
      (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker = true;
    });

    await page
      .getByRole('group', { name: 'Idioma' })
      .getByRole('link', { name: 'English' })
      .click();

    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    const marker = await page.evaluate(
      () => (window as Window & { clientRouterMarker?: boolean }).clientRouterMarker
    );
    expect(marker).toBe(true);
  });
});
