import { activateAllRailItems, initRail } from '@/lib/motion/rail';

/** Marks every phase as active: the static state, without motion. */
export const activateAllPhases = activateAllRailItems;

/**
 * How I work page phases. The markup renders every phase active, which is
 * the final state without JavaScript or under reduced motion. With motion,
 * a phase is active only while it crosses 60% of the viewport (its dot fills
 * and its outlined number takes the accent), and the rail fills with the
 * scroll. The numbers' `data-speed` parallax belongs to `initParallax`. The
 * dots, numbers and rail fill stay hidden while `data-motion-pending` is set,
 * so clearing the static state on load never shows.
 */
export function initPhases(root: ParentNode): () => void {
  return initRail(root, {
    container: '[data-phases]',
    item: '[data-phase]',
    fill: '[data-phases-rail-fill]',
    list: '[data-phases-list]',
    line: '60%',
    mode: 'band',
  });
}
