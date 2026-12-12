import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DECK_FAN, initWorkDeck } from '@/lib/motion/work-deck';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = `
    <section>
      <div data-deck>
        <div data-deck-card="2"><div data-deck-enter></div></div>
        <div data-deck-card="3"><div data-deck-enter></div></div>
        <div data-deck-card="1"><div data-deck-enter></div></div>
      </div>
    </section>
  `;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('initWorkDeck', () => {
  it('does nothing under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });

    initWorkDeck(document)();

    expect(motionMock.gsap.from).not.toHaveBeenCalled();
    expect(motionMock.gsap.timeline).not.toHaveBeenCalled();
  });

  it('deals in the inner wrappers and fans out the outer cards', () => {
    stubMatchMedia({ [REDUCE]: false });

    const teardown = initWorkDeck(document);

    const [targets, vars] = motionMock.gsap.from.mock.calls[0] as [
      HTMLElement[],
      { x: (index: number) => number; rotation: (index: number) => number },
    ];
    expect(targets.every((target) => target.hasAttribute('data-deck-enter'))).toBe(true);
    expect([0, 1, 2].map(vars.x)).toEqual([-90, 90, 0]);
    expect([0, 1, 2].map(vars.rotation)).toEqual([-5, 5, 0]);

    const fan = motionMock.timelineCalls.filter((call) => call.method === 'to');
    expect(fan.map(({ args }) => (args[0] as HTMLElement).dataset.deckCard)).toEqual([
      '2',
      '3',
      '1',
    ]);
    expect(fan.map(({ args }) => args[1])).toEqual([DECK_FAN['2'], DECK_FAN['3'], DECK_FAN['1']]);
    expect(motionMock.timelineCalls[0]?.args[0]).toMatchObject({
      scrollTrigger: { start: 'top top', end: 'bottom top', scrub: true },
    });

    teardown();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });

  it('does nothing on pages without a deck', () => {
    stubMatchMedia({ [REDUCE]: false });
    document.body.innerHTML = '';

    initWorkDeck(document)();

    expect(motionMock.gsap.from).not.toHaveBeenCalled();
  });
});
