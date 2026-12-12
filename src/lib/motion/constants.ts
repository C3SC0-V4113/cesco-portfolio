/**
 * Motion constants with no dependencies, so the server-rendered layout can
 * read them without pulling GSAP into the server build.
 */

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Set on <html> by the head bootstrap while entrance targets wait hidden. */
export const MOTION_PENDING_ATTRIBUTE = 'data-motion-pending';
