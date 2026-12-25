import { initCaseChapters } from '@/lib/motion/case-chapters';
import { MOTION_PENDING_ATTRIBUTE, MOTION_PENDING_TIMER_KEY } from '@/lib/motion/constants';
import { initEnter } from '@/lib/motion/enter';
import { initHeroMark } from '@/lib/motion/hero-mark';
import { initHomeHow } from '@/lib/motion/home-how';
import { initParallax } from '@/lib/motion/parallax';
import { initPhases } from '@/lib/motion/phases';
import { initReveal } from '@/lib/motion/reveal';
import { initScrollShape } from '@/lib/motion/scroll-shape';
import { initTimeline } from '@/lib/motion/timeline';
import { initWorkDeck } from '@/lib/motion/work-deck';

// Every helper finds its own hooks under the root and is a no-op without them,
// so view-specific ones (the home mark and how band, the work deck, the case
// chapters nav, the How I work phases, the About timeline) mount here too, on
// the same lifecycle and before the pending guard is released.
// initCaseChapters is state, not decoration: it also runs under reduced motion.
const initializers = [
  initEnter,
  initReveal,
  initParallax,
  initScrollShape,
  initHeroMark,
  initHomeHow,
  initWorkDeck,
  initCaseChapters,
  initPhases,
  initTimeline,
];

/**
 * Builds every attribute-driven animation under `root`, then releases the
 * hidden-before-animate guard. Each helper is a no-op under reduced motion,
 * so this also serves as the "show everything" path. Returns one teardown that
 * reverts all of them.
 *
 * A helper that throws is reported and skipped: the others still build and
 * are still reverted, and the guard is released either way, so one broken
 * section never leaves the page hidden or leaks triggers.
 */
export function buildPageMotion(root: ParentNode): () => void {
  const teardowns: (() => void)[] = [];

  try {
    for (const init of initializers) {
      try {
        teardowns.push(init(root));
      } catch (error) {
        console.error('Page motion helper failed to build', error);
      }
    }
  } finally {
    // Cancel the head bootstrap's safety timer too, so it never fires on a
    // later page and drops the hold an early navigation has just set.
    window.clearTimeout(window[MOTION_PENDING_TIMER_KEY]);
    document.documentElement.removeAttribute(MOTION_PENDING_ATTRIBUTE);
  }

  return () => {
    for (const teardown of teardowns.reverse()) teardown();
  };
}
