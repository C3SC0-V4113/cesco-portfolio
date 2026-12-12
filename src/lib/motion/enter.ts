import { gsap } from 'gsap';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

const LINE_SELECTOR =
  '[data-motion="enter"] [data-mask-inner], [data-motion="hero"] [data-mask-inner]';

/**
 * Page entrance: headline lines rise out of their masks, then the lede fades
 * up. Runs once per page load and returns a teardown that reverts it.
 */
export function initEnter(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const lines = Array.from(root.querySelectorAll<HTMLElement>(LINE_SELECTOR));
  const ledes = Array.from(root.querySelectorAll<HTMLElement>('[data-motion-lede]'));
  if (lines.length === 0 && ledes.length === 0) return noop;

  return withScrollTrigger(() => {
    const timeline = gsap.timeline({ defaults: { ease: 'power4.out' } });

    if (lines.length > 0) {
      timeline.from(lines, { yPercent: 110, duration: 0.9, stagger: 0.08 });
    }
    if (ledes.length > 0) {
      timeline.from(ledes, { y: 14, opacity: 0, duration: 0.6 }, lines.length > 0 ? '-=0.6' : 0);
    }
  });
}
