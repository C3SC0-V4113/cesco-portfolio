import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';

export type Theme = 'light' | 'dark';

/** Also read by the inline bootstrap in `src/components/common/theme-script.astro`. */
export const THEME_STORAGE_KEY = 'cesco-theme';

/** Set on <html> for one frame while the theme flips; global.css disables transitions under it. */
const SWITCHING_ATTRIBUTE = 'data-theme-switching';

/** Keep as a string literal: scripts/check-built-scripts.mjs looks for it in the build. */
const TOGGLE_SELECTOR = '[data-theme-toggle]';

export function getCurrentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/** Runs `swap` with transitions off, so colours change at once instead of animating. */
function withoutTransitions(swap: () => void): void {
  const root = document.documentElement;
  root.setAttribute(SWITCHING_ATTRIBUTE, '');
  swap();
  // Force a style flush while transitions are off, then restore them next frame.
  void window.getComputedStyle(root).opacity;
  window.requestAnimationFrame(() => root.removeAttribute(SWITCHING_ATTRIBUTE));
}

export function applyTheme(theme: Theme): void {
  withoutTransitions(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  });

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage may be disabled; the theme still applies to this page.
  }
}

export function toggleTheme(): Theme {
  const next: Theme = getCurrentTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

function handleDocumentClick(event: MouseEvent): void {
  if (event.target instanceof Element && event.target.closest(TOGGLE_SELECTOR)) {
    toggleTheme();
  }
}

let listening = false;

/**
 * Wires every `[data-theme-toggle]` button through one delegated listener on the
 * document, so it keeps working when markup is swapped. Safe to call more than once.
 */
export function initThemeToggle(): void {
  if (listening) return;
  listening = true;
  document.addEventListener('click', handleDocumentClick);
}

function carryThemeOntoIncomingPage(event: TransitionBeforeSwapEvent): void {
  event.newDocument.documentElement.classList.toggle('dark', getCurrentTheme() === 'dark');
}

let carrying = false;

/**
 * ClientRouter replaces the <html> attributes with the incoming page's, which
 * would drop the `.dark` class on every navigation. This copies the current
 * theme onto the new document before it is swapped in. Safe to call more than once.
 */
export function keepThemeAcrossNavigations(): void {
  if (carrying) return;
  carrying = true;
  document.addEventListener('astro:before-swap', carryThemeOntoIncomingPage);
}
