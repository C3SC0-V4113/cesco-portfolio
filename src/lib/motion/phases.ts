import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

const ACTIVE_ATTRIBUTE = 'data-active';

/**
 * Set on `[data-phases]` once the scroll state is built: the dot and number
 * transitions only apply under it, so clearing the static all-active state
 * on load never animates.
 */
const LIVE_ATTRIBUTE = 'data-live';

/** Where a phase counts as "current": its box crosses 60% of the viewport. */
const ACTIVE_LINE = '60%';

/** Marks every phase as active: the static state, without motion. */
export function activateAllPhases(phases: readonly HTMLElement[]): void {
  for (const phase of phases) phase.setAttribute(ACTIVE_ATTRIBUTE, '');
}

/**
 * How I work page phases. The markup renders every phase active, which is
 * the final state without JavaScript or under reduced motion. With motion,
 * a phase is active only while it crosses the active line (its dot fills and
 * its outlined number takes the accent), and the rail fills with the scroll.
 * The numbers' `data-speed` parallax belongs to `initParallax`. The dots,
 * numbers and rail fill stay hidden while `data-motion-pending` is set, so
 * clearing the static state on load never shows.
 */
export function initPhases(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const container = root.querySelector<HTMLElement>('[data-phases]');
  if (!container) return noop;

  const phases = Array.from(container.querySelectorAll<HTMLElement>('[data-phase]'));
  if (phases.length === 0) return noop;

  const list = container.querySelector<HTMLElement>('[data-phases-list]') ?? container;
  const fill = container.querySelector<HTMLElement>('[data-phases-rail-fill]');

  const revert = withScrollTrigger(() => {
    for (const phase of phases) {
      phase.removeAttribute(ACTIVE_ATTRIBUTE);
      ScrollTrigger.create({
        trigger: phase,
        start: `top ${ACTIVE_LINE}`,
        end: `bottom ${ACTIVE_LINE}`,
        onToggle: (self) => {
          phase.toggleAttribute(ACTIVE_ATTRIBUTE, self.isActive);
        },
      });
    }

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

  // Flush the cleared state before the transitions switch on.
  container.getBoundingClientRect();
  container.setAttribute(LIVE_ATTRIBUTE, '');

  return () => {
    container.removeAttribute(LIVE_ATTRIBUTE);
    revert();
    activateAllPhases(phases);
  };
}
