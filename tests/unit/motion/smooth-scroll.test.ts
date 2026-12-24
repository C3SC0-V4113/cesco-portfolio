import { beforeEach, describe, expect, it, vi } from 'vitest';

import { destroySmoothScroll, initSmoothScroll } from '@/lib/motion/smooth-scroll';

import { motionMock } from './gsap-mock';

const lenis = vi.hoisted(() => ({
  options: [] as unknown[],
  on: vi.fn(),
  raf: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));
vi.mock('lenis', () => ({
  default: class {
    on = lenis.on;
    raf = lenis.raf;
    destroy = lenis.destroy;
    constructor(options: unknown) {
      lenis.options.push(options);
    }
  },
}));

describe('smooth scroll', () => {
  beforeEach(() => {
    destroySmoothScroll();
    motionMock.reset();
    lenis.options.length = 0;
  });

  it('starts one Lenis on the GSAP ticker with the site options', () => {
    initSmoothScroll();
    initSmoothScroll();

    expect(lenis.options).toEqual([{ lerp: 0.14, smoothWheel: true }]);
    expect(lenis.on).toHaveBeenCalledWith('scroll', motionMock.ScrollTrigger.update);
    expect(motionMock.gsap.ticker.add).toHaveBeenCalledOnce();
    expect(motionMock.gsap.ticker.lagSmoothing).toHaveBeenCalledWith(0);
    expect(document.documentElement.hasAttribute('data-smooth-scroll')).toBe(true);
  });

  it('tears Lenis down and can start again', () => {
    initSmoothScroll();
    destroySmoothScroll();

    expect(lenis.destroy).toHaveBeenCalledOnce();
    expect(document.documentElement.hasAttribute('data-smooth-scroll')).toBe(false);
    expect(motionMock.gsap.ticker.remove).toHaveBeenCalledWith(
      motionMock.gsap.ticker.add.mock.calls[0]?.[0]
    );

    initSmoothScroll();
    expect(lenis.options).toHaveLength(2);
  });
});
