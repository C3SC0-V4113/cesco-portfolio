import { initEnter } from '@/lib/motion/enter';
import { initParallax } from '@/lib/motion/parallax';
import { initReveal } from '@/lib/motion/reveal';
import { initScrollShape } from '@/lib/motion/scroll-shape';

/** Set on <html> by the head bootstrap while entrance targets wait hidden. */
export const MOTION_PENDING_ATTRIBUTE = 'data-motion-pending';

/**
 * Builds every attribute-driven animation under `root`, then releases the
 * hidden-before-animate guard. Each helper is a no-op under reduced motion,
 * so this also serves as the "show everything" path. Returns one teardown that
 * reverts all of them.
 */
export function buildPageMotion(root: ParentNode): () => void {
  const teardowns = [initEnter(root), initReveal(root), initParallax(root), initScrollShape(root)];

  document.documentElement.removeAttribute(MOTION_PENDING_ATTRIBUTE);

  return () => {
    for (const teardown of teardowns.reverse()) teardown();
  };
}
