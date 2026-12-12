import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { initHeroMark } from '@/lib/motion/hero-mark';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = `
    <div data-stage-light><div data-stage-glow></div></div>
    <figure data-hero-mark><div data-mark-turn><div data-mark-intro></div></div></figure>
  `;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('initHeroMark', () => {
  it('does nothing under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });

    initHeroMark(document)();

    expect(motionMock.gsap.from).not.toHaveBeenCalled();
  });

  it('animates the inner glow and intro wrapper, never the tucked outer ones', () => {
    stubMatchMedia({ [REDUCE]: false });

    const teardown = initHeroMark(document);
    const targets = motionMock.gsap.from.mock.calls.map(([target]) => target as HTMLElement);

    expect(targets.map((target) => Object.keys(target.dataset)[0])).toEqual([
      'stageGlow',
      'heroMark',
      'markIntro',
    ]);
    const intro = motionMock.gsap.from.mock.calls[2]?.[1];
    expect(intro).toMatchObject({ rotationX: 12, rotationY: -52, duration: 1.1 });
    expect(intro).not.toHaveProperty('opacity');

    teardown();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });
});
