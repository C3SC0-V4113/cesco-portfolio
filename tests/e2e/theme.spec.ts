import { expect, test } from '@playwright/test';

test.describe('theme toggle', () => {
  test.use({ colorScheme: 'light' });

  test('switches to dark, persists across reloads and switches back', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).not.toHaveClass(/\bdark\b/);

    await page.getByRole('button', { name: 'Cambiar a tema oscuro' }).click();

    await expect(html).toHaveClass(/\bdark\b/);
    expect(await page.evaluate(() => localStorage.getItem('cesco-theme'))).toBe('dark');

    await page.reload();

    await expect(html).toHaveClass(/\bdark\b/);
    await page.getByRole('button', { name: 'Cambiar a tema claro' }).click();

    await expect(html).not.toHaveClass(/\bdark\b/);
    expect(await page.evaluate(() => localStorage.getItem('cesco-theme'))).toBe('light');
  });

  test('works from the keyboard and keeps the dark color scheme after a reload', async ({
    page,
  }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Cambiar a tema oscuro' });

    // Tab from the top of the page until the toggle has focus; the stop count varies by engine.
    await expect(async () => {
      await page.keyboard.press('Tab');
      await expect(toggle).toBeFocused({ timeout: 200 });
    }).toPass({ timeout: 10_000 });
    await page.keyboard.press('Enter');

    await page.reload();

    const html = page.locator('html');
    await expect(html).toHaveClass(/\bdark\b/);
    expect(await html.evaluate((element) => getComputedStyle(element).colorScheme)).toBe('dark');
  });

  test('labels the action in English on the English page', async ({ page }) => {
    await page.goto('/en/');

    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  });
});

test.describe('system preference', () => {
  test.use({ colorScheme: 'dark' });

  test('follows a dark system theme when nothing is stored', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await expect(page.getByRole('button', { name: 'Cambiar a tema claro' })).toBeVisible();
  });
});
