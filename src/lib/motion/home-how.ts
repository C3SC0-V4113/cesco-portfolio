import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/** Set on `[data-how]` while the motion runs: dims inactive steps, shows the number. */
const HOW_LIVE_ATTRIBUTE = 'data-live';
const ACTIVE_ATTRIBUTE = 'data-active';

/** Where a step counts as "current": its box crosses 62% of the viewport. */
const ACTIVE_LINE = '62%';

/** Marks step `index` as the active one and clears the rest. */
export function activateStep(steps: readonly HTMLElement[], index: number): void {
  steps.forEach((step, position) => {
    step.toggleAttribute(ACTIVE_ATTRIBUTE, position === index);
  });
}

/**
 * `yPercent` of the number track that shows number `index`: the track stacks
 * `count` one-line numbers, so each one is `100 / count` percent of it.
 */
export function trackOffset(index: number, count: number): number {
  return count > 0 ? -(100 / count) * index : 0;
}

/**
 * Home "How I work" band. The aside is sticky in CSS; as each step crosses
 * the active line it becomes current, the big number slides to it and the rail
 * fills with the scroll. Without motion nothing runs: the number stays hidden,
 * every step reads at full strength and the rail is full.
 */
export function initHomeHow(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const band = root.querySelector<HTMLElement>('[data-how]');
  if (!band) return noop;

  const steps = Array.from(band.querySelectorAll<HTMLElement>('[data-how-step]'));
  if (steps.length === 0) return noop;

  const list = band.querySelector<HTMLElement>('[data-how-list]') ?? band;
  const track = band.querySelector<HTMLElement>('[data-how-number-track]');
  const fill = band.querySelector<HTMLElement>('[data-how-rail-fill]');

  function activate(index: number): void {
    activateStep(steps, index);
    if (track) {
      gsap.to(track, {
        yPercent: trackOffset(index, steps.length),
        duration: 0.6,
        ease: 'power3.out',
        overwrite: true,
      });
    }
  }

  const revert = withScrollTrigger(() => {
    band.setAttribute(HOW_LIVE_ATTRIBUTE, '');
    activateStep(steps, 0);

    steps.forEach((step, index) => {
      ScrollTrigger.create({
        trigger: step,
        start: `top ${ACTIVE_LINE}`,
        end: `bottom ${ACTIVE_LINE}`,
        onToggle: (self) => {
          if (self.isActive) activate(index);
        },
      });
    });

    if (fill) {
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: `top ${ACTIVE_LINE}`,
            end: `bottom ${ACTIVE_LINE}`,
            scrub: true,
          },
        }
      );
    }
  });

  return () => {
    revert();
    // The number tweens start from scroll callbacks, outside the context.
    if (track) {
      gsap.killTweensOf(track);
      gsap.set(track, { clearProps: 'transform' });
    }
    band.removeAttribute(HOW_LIVE_ATTRIBUTE);
    for (const step of steps) step.removeAttribute(ACTIVE_ATTRIBUTE);
  };
}
