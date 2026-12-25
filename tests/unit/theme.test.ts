import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  THEME_STORAGE_KEY,
  getCurrentTheme,
  initThemeToggle,
  keepThemeAcrossNavigations,
  toggleTheme,
} from '@/lib/theme';

function createToggle(): HTMLButtonElement {
  const button = document.createElement('button');
  button.dataset.themeToggle = '';
  button.append(document.createElement('span'));
  document.body.append(button);
  return button;
}

describe('theme', () => {
  beforeEach(() => {
    document.documentElement.className = '';
    window.localStorage.clear();
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('toggles the dark class and stores the choice', () => {
    expect(toggleTheme()).toBe('dark');
    expect(getCurrentTheme()).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    expect(toggleTheme()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('switches the theme from a click anywhere inside a toggle, once per click', () => {
    initThemeToggle();
    initThemeToggle();
    const button = createToggle();

    button.querySelector('span')?.click();
    expect(getCurrentTheme()).toBe('dark');

    button.click();
    expect(getCurrentTheme()).toBe('light');
  });

  it('ignores clicks outside a toggle', () => {
    initThemeToggle();
    document.body.click();

    expect(getCurrentTheme()).toBe('light');
  });

  it('carries the current theme onto the incoming page of a client-side navigation', () => {
    keepThemeAcrossNavigations();
    keepThemeAcrossNavigations();
    toggleTheme();

    const incoming = document.implementation.createHTMLDocument();
    const event = Object.assign(new Event('astro:before-swap'), { newDocument: incoming });
    document.dispatchEvent(event);

    expect(incoming.documentElement.classList.contains('dark')).toBe(true);
  });
});
