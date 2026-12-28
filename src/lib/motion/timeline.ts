import { activateAllRailItems, initRail } from '@/lib/motion/rail';

/** Marks every item as active: the static state, without motion. */
export const activateAllTimelineItems = activateAllRailItems;

/**
 * About page timeline. The markup renders every item active, which is the
 * final state without JavaScript or under reduced motion. With motion, an
 * item becomes active once its top crosses 65% of the viewport and stays
 * active further down (it clears again when scrolled back above the line),
 * while the line fills with the scroll. The dots and the fill stay hidden
 * while `data-motion-pending` is set, so clearing the static state on load
 * never shows.
 */
export function initTimeline(root: ParentNode): () => void {
  return initRail(root, {
    container: '[data-timeline]',
    item: '[data-timeline-item]',
    fill: '[data-timeline-fill]',
    list: '[data-timeline-list]',
    line: '65%',
    mode: 'past',
  });
}
