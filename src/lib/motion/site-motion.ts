import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { MOTION_PENDING_ATTRIBUTE, REDUCED_MOTION_QUERY } from '@/lib/motion/constants';
import { prefersReducedMotion } from '@/lib/motion/core';
import { buildPageMotion } from '@/lib/motion/page-motion';
import {
  destroySmoothScroll,
  initSmoothScroll,
  syncScrollPosition,
} from '@/lib/motion/smooth-scroll';

import type { TransitionBeforeSwapEvent } from 'astro:transitions/client';

// Held here so a navigation reverts exactly what the last build made.
let teardownPageMotion: (() => void) | null = null;
let mounted = false;

function stopPageMotion(): void {
  teardownPageMotion?.();
  teardownPageMotion = null;
}

/**
 * Builds the page's motion, then starts Lenis and refreshes ScrollTrigger so it
 * measures triggers that already exist. Under reduced motion every helper is a
 * no-op and Lenis stays off, which shows the page in its final state.
 */
function start(): void {
  stopPageMotion();
  teardownPageMotion = buildPageMotion(document);

  if (prefersReducedMotion()) {
    destroySmoothScroll();
    return;
  }
  initSmoothScroll();
  ScrollTrigger.refresh();
}

/**
 * Reverts the outgoing page and hides the incoming page's entrance targets
 * until `start` builds them, as the head bootstrap does on a full load.
 */
function stop(event: TransitionBeforeSwapEvent): void {
  stopPageMotion();
  destroySmoothScroll();
  if (!prefersReducedMotion()) {
    event.newDocument.documentElement.setAttribute(MOTION_PENDING_ATTRIBUTE, '');
  }
}

/**
 * Mounts the site's motion once: attribute-driven page motion
 * (`buildPageMotion`) plus Lenis smooth scroll, kept in step with ClientRouter
 * and the reduced-motion preference. ClientRouter never re-runs a module
 * script, so everything hangs off lifecycle events; `astro:page-load` also
 * fires on the first load. Safe to call more than once.
 */
export function mountSiteMotion(): void {
  if (mounted) return;
  mounted = true;

  document.addEventListener('astro:page-load', start);
  document.addEventListener('astro:before-swap', stop);
  // After Astro has placed the new page and before any view builds.
  document.addEventListener('astro:after-swap', syncScrollPosition);
  window.matchMedia(REDUCED_MOTION_QUERY).addEventListener('change', start);
}
