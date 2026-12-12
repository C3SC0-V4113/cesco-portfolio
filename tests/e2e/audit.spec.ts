import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

import { missingPages, sitePages } from './support/site-pages';

/**
 * The launch audit: axe on every page, in both locales, in light and dark, with
 * reduced and normal motion. The per-page specs already run axe in every
 * engine; this matrix runs in Chromium only, since axe's rules do not depend on
 * the engine and three engines would triple a long run for no new findings
 * (`@chromium-only`, see playwright.config.ts).
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const auditedPages = [
  ...sitePages.map(({ name, locale, path }) => ({ name: `${name} (${locale})`, path })),
  { name: '404 (es)', path: missingPages.es },
  { name: '404 (en)', path: missingPages.en },
];

/**
 * Waits until the entrance has released its guard, the page's headline and lede
 * have faded in fully, and no element is caught half-way through a GSAP fade
 * (an inline opacity between 0 and 1), so contrast is measured on the final
 * colours. Reveals further down the page still sit at opacity 0, which axe
 * treats as hidden. With reduced motion it passes at once.
 */
async function settleMotion(page: Page) {
  await expect(page.locator('html')).not.toHaveAttribute('data-motion-pending');
  await expect
    .poll(() =>
      page.evaluate(() => {
        const opacity = (element: Element) => Number(getComputedStyle(element).opacity);
        const entrance = [
          ...document.querySelectorAll(
            '[data-motion="enter"], [data-motion="hero"], [data-motion-lede]'
          ),
        ].filter((element) => opacity(element) < 1);
        const fading = [...document.querySelectorAll('[style*="opacity"]')].filter(
          (element) => opacity(element) > 0 && opacity(element) < 1
        );
        return entrance.length + fading.length;
      })
    )
    .toBe(0);
}

test.describe('launch accessibility audit', { tag: '@chromium-only' }, () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const reducedMotion of ['reduce', 'no-preference'] as const) {
      test.describe(`${colorScheme}, motion ${reducedMotion}`, () => {
        test.use({ colorScheme, reducedMotion });

        for (const { name, path } of auditedPages) {
          test(`${name} has no axe violations`, async ({ page }) => {
            await page.goto(path);
            await expect(page.locator('html')).toHaveClass(
              colorScheme === 'dark' ? /\bdark\b/ : /^(?!.*\bdark\b)/
            );
            await settleMotion(page);

            const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

            expect(results.violations).toEqual([]);
          });
        }
      });
    }
  }
});
