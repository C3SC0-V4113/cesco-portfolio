import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/**
 * Where a reveal starts: when the element's top reaches `ratio` of the
 * viewport height, as `start: 'top 90%'` would, but never later than just
 * before the end of the page. An element in the last screen of a page could
 * otherwise never reach that line and would stay masked for good.
 */
export function revealStart(element: HTMLElement, ratio: number): () => number {
  return () =>
    Math.min(
      ScrollTrigger.maxScroll(window) - 1,
      element.getBoundingClientRect().top + window.scrollY - window.innerHeight * ratio
    );
}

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
        scrollTrigger: {
          trigger: heading,
          start: revealStart(heading, 0.9),
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }

    for (const list of lists) {
      if (list.children.length === 0) continue;

      gsap.from(list.children, {
        y: 28,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: list,
          start: revealStart(list, 0.85),
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }
  });
}
