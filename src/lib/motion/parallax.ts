import { gsap } from 'gsap';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/** `[data-speed]` parallax only runs where there is room for it (60rem). */
export const SPEED_QUERY = '(min-width: 60rem)';

/** Pixels of travel per unit of `data-speed`, each way. */
const SPEED_DISTANCE = 220;

function scrubAcross(element: HTMLElement) {
  return {
    trigger: element.parentElement ?? element,
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
  };
}

/**
 * Scrubbed parallax. `[data-speed]` moves by `speed × 220px` each way (wide
 * screens only), `[data-parallax]` by 8% and `[data-parallax-media]` by 2.5%
 * of its own height, so media scaled up a little never shows its edges.
 */
export function initParallax(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const speeds = Array.from(root.querySelectorAll<HTMLElement>('[data-speed]'));
  const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax]'));
  const media = Array.from(root.querySelectorAll<HTMLElement>('[data-parallax-media]'));
  if (speeds.length === 0 && layers.length === 0 && media.length === 0) return noop;

  const revertLayers = withScrollTrigger(() => {
    for (const layer of layers) {
      gsap.fromTo(
        layer,
        { yPercent: -8 },
        { yPercent: 8, ease: 'none', scrollTrigger: scrubAcross(layer) }
      );
    }
    for (const item of media) {
      gsap.fromTo(
        item,
        { yPercent: -2.5 },
        { yPercent: 2.5, ease: 'none', scrollTrigger: scrubAcross(item) }
      );
    }
  });

  if (speeds.length === 0) return revertLayers;

  // matchMedia builds and reverts the speed tweens as the viewport crosses the
  // breakpoint, so a resize never leaves a phase number stranded mid-travel.
  const wide = gsap.matchMedia();
  wide.add(SPEED_QUERY, () => {
    for (const element of speeds) {
      const speed = Number.parseFloat(element.dataset.speed ?? '');
      if (!Number.isFinite(speed) || speed === 0) continue;

      const distance = speed * SPEED_DISTANCE;
      gsap.fromTo(
        element,
        { y: distance },
        { y: -distance, ease: 'none', scrollTrigger: scrubAcross(element) }
      );
    }
  });

  return () => {
    wide.revert();
    revertLayers();
  };
}
