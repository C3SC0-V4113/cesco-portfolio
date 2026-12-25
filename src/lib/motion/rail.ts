import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

const ACTIVE_ATTRIBUTE = 'data-active';

/**
 * Set on the container once the scroll state is built: the markup's state
 * transitions only apply under it, so clearing the static all-active state on
 * load never animates.
 */
const LIVE_ATTRIBUTE = 'data-live';

/**
 * - `band`: an item is active only while its box crosses the line.
 * - `past`: an item is active once its top has crossed the line, and clears
 *   again when scrolled back above it.
 */
export type RailMode = 'band' | 'past';

export interface RailOptions {
  /** The container selector; it gets `data-live` while the rail runs. */
  container: string;
  /** The items' selector, inside the container. */
  item: string;
  /** The fill's selector, scrubbed `scaleY 0 → 1`. */
  fill: string;
  /** The list's selector, trigger of the fill (the container if missing). */
  list: string;
  /** The active line, as a viewport percentage such as `'60%'`. */
  line: string;
  mode: RailMode;
}

/** Marks every item as active: the static state, without motion. */
export function activateAllRailItems(items: readonly HTMLElement[]): void {
  for (const item of items) item.setAttribute(ACTIVE_ATTRIBUTE, '');
}

/**
 * A scroll rail: a list whose items are rendered with `data-active` (the
 * final state without JavaScript or under reduced motion) and a fill that
 * grows with the scroll. With motion, the items' `data-active` follows the
 * active line per `mode`. Returns a teardown that restores the static state.
 */
export function initRail(root: ParentNode, options: RailOptions): () => void {
  if (prefersReducedMotion()) return noop;

  const container = root.querySelector<HTMLElement>(options.container);
  if (!container) return noop;

  const items = Array.from(container.querySelectorAll<HTMLElement>(options.item));
  if (items.length === 0) return noop;

  const list = container.querySelector<HTMLElement>(options.list) ?? container;
  const fill = container.querySelector<HTMLElement>(options.fill);
  const { line, mode } = options;

  const revert = withScrollTrigger(() => {
    for (const item of items) {
      item.removeAttribute(ACTIVE_ATTRIBUTE);
      if (mode === 'band') {
        ScrollTrigger.create({
          trigger: item,
          start: `top ${line}`,
          end: `bottom ${line}`,
          onToggle: (self) => {
            item.toggleAttribute(ACTIVE_ATTRIBUTE, self.isActive);
          },
        });
      } else {
        ScrollTrigger.create({
          trigger: item,
          start: `top ${line}`,
          onEnter: () => {
            item.setAttribute(ACTIVE_ATTRIBUTE, '');
          },
          onLeaveBack: () => {
            item.removeAttribute(ACTIVE_ATTRIBUTE);
          },
        });
      }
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
            start: `top ${line}`,
            end: `bottom ${line}`,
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
    activateAllRailItems(items);
  };
}
