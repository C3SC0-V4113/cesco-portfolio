export type Theme = 'light' | 'dark';

/** Also read by the inline bootstrap script in the base layout. */
export const THEME_STORAGE_KEY = 'cesco-theme';

export function getCurrentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark');

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage may be disabled; the theme still applies to this page.
  }
}
