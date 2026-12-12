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
