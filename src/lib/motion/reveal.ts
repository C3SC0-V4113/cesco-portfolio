import { gsap } from 'gsap';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/**
 * Scroll reveals that play once: `[data-motion="reveal"]` headings lift their
 * mask lines, and the children of `[data-motion="rise"]` lists rise in turn.
 */
export function initReveal(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const headings = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="reveal"]'));
  const lists = Array.from(root.querySelectorAll<HTMLElement>('[data-motion="rise"]'));
  if (headings.length === 0 && lists.length === 0) return noop;

  return withScrollTrigger(() => {
    for (const heading of headings) {
      const lines = heading.querySelectorAll<HTMLElement>('[data-mask-inner]');
      if (lines.length === 0) continue;

      gsap.from(lines, {
        yPercent: 105,
        duration: 0.8,
        stagger: 0.08,
        ease: 'power4.out',
        scrollTrigger: { trigger: heading, start: 'top 90%', once: true },
      });
    }

    for (const list of lists) {
      if (list.children.length === 0) continue;

      gsap.from(list.children, {
        y: 28,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: { trigger: list, start: 'top 85%', once: true },
      });
    }
  });
}
