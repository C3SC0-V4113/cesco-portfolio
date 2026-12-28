import { gsap } from 'gsap';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/** Where each card deals in from, by DOM order (d2 back left, d3 back right, d1 front). */
const DEAL_X = [-90, 90, 0];
const DEAL_ROTATION = [-5, 5, 0];

/** How far each card fans out while the hero scrolls away, by `data-deck-card`. */
export const DECK_FAN: Record<string, gsap.TweenVars> = {
  '1': { y: -30 },
  '2': { x: -50, y: -80, rotation: -3 },
  '3': { x: 60, y: -130, rotation: 3 },
};

/**
 * Work hero deck. On load the cards deal in (the inner `[data-deck-enter]`
 * wrappers); while the hero scrolls away the outer `[data-deck-card]` wrappers
 * fan out, scrubbed. The two never write the same element, so the scrub never
 * records a mid-entrance transform. Without motion the cards rest in the CSS fan.
 */
export function initWorkDeck(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const deck = root.querySelector<HTMLElement>('[data-deck]');
  if (!deck) return noop;

  const cards = Array.from(deck.querySelectorAll<HTMLElement>('[data-deck-card]'));
  if (cards.length === 0) return noop;
  const enters = cards
    .map((card) => card.querySelector<HTMLElement>('[data-deck-enter]'))
    .filter((enter): enter is HTMLElement => enter !== null);
  const hero = deck.closest<HTMLElement>('section') ?? deck;

  return withScrollTrigger(() => {
    gsap.from(enters, {
      x: (index: number) => DEAL_X[index] ?? 0,
      y: 60,
      rotation: (index: number) => DEAL_ROTATION[index] ?? 0,
      opacity: 0,
      duration: 1,
      stagger: 0.07,
      ease: 'power3.out',
      delay: 0.1,
    });

    const fan = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
    for (const card of cards) {
      const vars = DECK_FAN[card.dataset.deckCard ?? ''];
      if (vars) fan.to(card, vars, 0);
    }
  });
}
