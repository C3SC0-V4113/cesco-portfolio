import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

const ROUNDED = 28;

/**
 * Scroll-scrubbed container shapes. Containers scale whole and only their
 * corners are clipped, so content is never cropped.
 *
 * - `[data-scroll="tuck"]` (home stage): shrinks and rounds as it scrolls away,
 *   its `[data-stage-light]` drifts and dims and its `[data-mark-turn]` turns.
 * - `[data-scroll="open"]` (cobalt bands, case screenshot band): starts small
 *   and rounded and opens to full bleed as it reaches the upper third.
 */
export function initScrollShape(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const tucks = Array.from(root.querySelectorAll<HTMLElement>('[data-scroll="tuck"]'));
  const opens = Array.from(root.querySelectorAll<HTMLElement>('[data-scroll="open"]'));
  if (tucks.length === 0 && opens.length === 0) return noop;

  return withScrollTrigger(() => {
    for (const stage of tucks) {
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: stage, start: 'top top', end: 'bottom top', scrub: true },
      });

      timeline.fromTo(
        stage,
        { scale: 1, borderRadius: 0, clipPath: 'inset(0% round 0px)', transformOrigin: '50% 100%' },
        { scale: 0.94, borderRadius: ROUNDED, clipPath: `inset(0% round ${ROUNDED}px)` },
        0
      );

      const light = stage.querySelector<HTMLElement>('[data-stage-light]');
      if (light) timeline.to(light, { xPercent: -10, yPercent: -8, opacity: 0.55 }, 0);

      const mark = stage.querySelector<HTMLElement>('[data-mark-turn]');
      if (mark) timeline.to(mark, { rotationY: 48 }, 0);
    }

    for (const band of opens) {
      gsap.fromTo(
        band,
        {
          scale: 0.9,
          borderRadius: ROUNDED,
          clipPath: `inset(0% round ${ROUNDED}px)`,
          transformOrigin: '50% 0%',
        },
        {
          scale: 1,
          borderRadius: 0,
          clipPath: 'inset(0% round 0px)',
          ease: 'none',
          scrollTrigger: {
            trigger: band,
            start: 'top bottom',
            // Fully open once the band's top reaches 35% of the viewport, or at
            // the end of the page when the band sits too low to get there.
            end: () =>
              Math.min(
                ScrollTrigger.maxScroll(window),
                band.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.35
              ),
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  });
}
