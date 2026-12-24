/**
 * Motion constants with no dependencies, so the server-rendered layout can
 * read them without pulling GSAP into the server build.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Set on <html> while entrance targets wait hidden (see `motion-script.astro`). */
export const MOTION_PENDING_ATTRIBUTE = 'data-motion-pending';

/** How long the head bootstrap holds entrance targets if the motion bundle never runs. */
export const MOTION_PENDING_TIMEOUT_MS = 1500;
