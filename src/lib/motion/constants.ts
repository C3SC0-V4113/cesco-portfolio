/**
 * Motion constants with no dependencies, so the server-rendered layout can
 * read them without pulling GSAP into the server build.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Set on <html> while entrance targets wait hidden (see `motion-script.astro`). */
export const MOTION_PENDING_ATTRIBUTE = 'data-motion-pending';

/**
 * Window property holding the head bootstrap's safety timer, so releasing the
 * hold can cancel it before it fires on a later page.
 */
export const MOTION_PENDING_TIMER_KEY = '__motionPendingTimer';

declare global {
  interface Window {
    [MOTION_PENDING_TIMER_KEY]?: number;
  }
}

/** How long the head bootstrap holds entrance targets if the motion bundle never runs. */
export const MOTION_PENDING_TIMEOUT_MS = 1500;
