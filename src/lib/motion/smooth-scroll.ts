import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Set on <html> while Lenis runs: a state hook for tests and styles. Keep it a
 * string literal; scripts/check-built-scripts.mjs looks for it in the build.
 */
const SMOOTH_SCROLL_ATTRIBUTE = 'data-smooth-scroll';

let instance: Lenis | null = null;

function tick(time: number): void {
  // GSAP's ticker reports seconds; Lenis expects milliseconds.
  instance?.raf(time * 1000);
}

/**
 * Starts Lenis and drives it from GSAP's ticker so smooth scroll and
 * ScrollTrigger share one requestAnimationFrame loop. Callers gate it on
 * `prefersReducedMotion()`: reduced motion gets the browser's own scrolling.
 *
 * Do NOT add `ScrollTrigger.scrollerProxy()`. Lenis wraps the native scroll,
 * so ScrollTrigger already reads the right position; a proxy would make the two
 * fight over the same value.
 */
export function initSmoothScroll(): void {
  if (instance) return;

  gsap.registerPlugin(ScrollTrigger);

  instance = new Lenis({ lerp: 0.14, smoothWheel: true });
  instance.on('scroll', ScrollTrigger.update);

  gsap.ticker.add(tick);
  document.documentElement.setAttribute(SMOOTH_SCROLL_ATTRIBUTE, '');
  // Without this, GSAP's lag compensation makes scrubbed animations drift
  // behind the scrollbar.
  gsap.ticker.lagSmoothing(0);
}

/**
 * Hands ScrollTrigger the offset Astro just gave the new page.
 *
 * ScrollTrigger caches the window offset and only reads it again on a `scroll`
 * event, which it stops listening for once the teardown has killed every
 * trigger. Without this, the first refresh on `astro:page-load` records the
 * old page's offset and restores the new page there. Call it from
 * `astro:after-swap`, before any view builds.
 */
export function syncScrollPosition(): void {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.clearScrollMemory();
  ScrollTrigger.getScrollFunc(window)(window.scrollY);
}

/** Tears Lenis down and kills any trigger a view forgot to clean up. */
export function destroySmoothScroll(): void {
  if (!instance) return;

  gsap.ticker.remove(tick);
  instance.destroy();
  instance = null;
  document.documentElement.removeAttribute(SMOOTH_SCROLL_ATTRIBUTE);

  for (const trigger of ScrollTrigger.getAll()) {
    trigger.kill();
  }
}

/**
 * Scrolls to `target`, honouring its `scroll-margin-top`: through Lenis when it
 * runs, otherwise natively (instantly, since Lenis is off only under reduced
 * motion).
 */
export function scrollToElement(target: HTMLElement): void {
  if (instance) {
    const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    // A number, not the element: the destination is measured here, against
    // the live document, rather than left to Lenis.
    instance.scrollTo(target.getBoundingClientRect().top + window.scrollY - margin);
    return;
  }
  target.scrollIntoView({ behavior: 'auto', block: 'start' });
}
