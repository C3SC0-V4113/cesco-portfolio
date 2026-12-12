import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

const ACTIVE_ATTRIBUTE = 'data-active';

/**
 * Set on `[data-timeline]` once the scroll state is built: the dot
 * transitions only apply under it, so clearing the static all-active state
 * on load never animates.
 */
const LIVE_ATTRIBUTE = 'data-live';

/** Where an item lights up: its top crosses 65% of the viewport. */
const ACTIVE_LINE = '65%';

/** Marks every item as active: the static state, without motion. */
export function activateAllTimelineItems(items: readonly HTMLElement[]): void {
  for (const item of items) item.setAttribute(ACTIVE_ATTRIBUTE, '');
}

/**
 * About page timeline. The markup renders every item active, which is the
 * final state without JavaScript or under reduced motion. With motion, an
 * item becomes active once its top crosses the active line and stays active
 * further down (it clears again when scrolled back above the line), while the
 * line fills with the scroll.
 */
export function initTimeline(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const container = root.querySelector<HTMLElement>('[data-timeline]');
  if (!container) return noop;

  const items = Array.from(container.querySelectorAll<HTMLElement>('[data-timeline-item]'));
  if (items.length === 0) return noop;

  const list = container.querySelector<HTMLElement>('[data-timeline-list]') ?? container;
  const fill = container.querySelector<HTMLElement>('[data-timeline-fill]');

  const revert = withScrollTrigger(() => {
    for (const item of items) {
      item.removeAttribute(ACTIVE_ATTRIBUTE);
      ScrollTrigger.create({
        trigger: item,
        start: `top ${ACTIVE_LINE}`,
        onEnter: () => {
          item.setAttribute(ACTIVE_ATTRIBUTE, '');
        },
        onLeaveBack: () => {
          item.removeAttribute(ACTIVE_ATTRIBUTE);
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
    activateAllTimelineItems(items);
  };
}
