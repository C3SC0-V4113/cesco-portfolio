import { expect, test, type Locator, type Page } from '@playwright/test';

// Each scroll helper leaves GSAP's inline transform behind and changes it as the
// page scrolls, which static markup never does: these fail if the motion
// module is missing from the build.

/** Scale (`a`) and vertical offset (`f`) of an element's computed transform. */
function matrix(locator: Locator) {
  return locator.evaluate((element) => {
    const transform = getComputedStyle(element).transform;
    const value = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
    return { scale: value.a, y: value.f };
  });
}

async function scrollTo(page: Page, target: number | 'bottom') {
  await page.evaluate((y) => {
    window.scrollTo({
      top: y === 'bottom' ? document.documentElement.scrollHeight : y,
      behavior: 'instant',
    });
  }, target);
}

test.describe('scroll motion on the home', () => {
  test.use({ reducedMotion: 'no-preference', viewport: { width: 1280, height: 720 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-smooth-scroll');
  });

  test('reveals a section heading once it scrolls into view', async ({ page }) => {
    const heading = page.locator('#home-how-title');
    const line = heading.locator('[data-mask-inner]').first();

    // initReveal parks the lines below their mask until the heading arrives.
    await expect(line).toHaveAttribute('style', /transform/);
    expect((await matrix(line)).y).toBeGreaterThan(0);

    await heading.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await matrix(line)).y).toBe(0);
  });

  test('moves parallax layers with the scroll', async ({ page }) => {
    const speed = page.locator('[data-how] [data-speed]');
    const media = page.locator('[data-parallax-media]').first();
    await expect(speed).toHaveAttribute('style', /transform/);
    await expect(media).toHaveAttribute('style', /transform/);

    const speedBefore = (await matrix(speed)).y;
    await page.locator('[data-how]').scrollIntoViewIfNeeded();
    await expect.poll(async () => (await matrix(speed)).y).not.toBe(speedBefore);

    const mediaBefore = (await matrix(media)).y;
    await scrollTo(page, 0);
    await expect.poll(async () => (await matrix(media)).y).not.toBe(mediaBefore);
  });

  test('tucks the hero stage away and opens the CTA band', async ({ page }) => {
    const stage = page.locator('[data-scroll="tuck"]');
    const band = page.locator('[data-scroll="open"]');
    await expect(band).toHaveAttribute('style', /transform/);
    expect((await matrix(stage)).scale).toBe(1);
    expect((await matrix(band)).scale).toBeLessThan(1);

    await scrollTo(page, 400);
    await expect.poll(async () => (await matrix(stage)).scale).toBeLessThan(1);

    await scrollTo(page, 'bottom');
    await expect.poll(async () => (await matrix(band)).scale).toBe(1);
  });
});
