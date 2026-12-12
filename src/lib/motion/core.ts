import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Shared motion gates. Every helper in this folder reads them from here so the
 * reduced-motion contract in DESIGN.md is enforced in one place.
 *
 * Only helpers that something calls live here: react-doctor fails on an export
 * with no importer. Add `canHover` (`(hover: hover) and (pointer: fine)`) the
 * first time a hover effect needs it.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when the visitor asked for less motion. The single source of truth. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** The teardown a helper returns when it has nothing to undo. */
export function noop(): void {}

/**
 * Registers ScrollTrigger and runs `build` inside a GSAP context, returning a
 * teardown that reverts only what `build` created: its tweens go back to the
 * element's own CSS and its ScrollTriggers are killed. Triggers would leak
 * between ClientRouter navigations otherwise, and a reduced-motion switch
 * needs the inline styles gone, not frozen mid-animation.
 */
export function withScrollTrigger(build: () => void): () => void {
  gsap.registerPlugin(ScrollTrigger);

  const context = gsap.context(build);

  return () => {
    context.revert();
  };
}
