import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { activateStep, initHomeHow, trackOffset } from '@/lib/motion/home-how';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

const markup = `
  <section data-how>
    <div data-how-number><div data-how-number-track></div></div>
    <div><span data-how-rail-fill></span></div>
    <ol data-how-list>
      <li data-how-step>One</li>
      <li data-how-step>Two</li>
      <li data-how-step>Three</li>
      <li data-how-step>Four</li>
    </ol>
  </section>
`;

type ToggleConfig = {
  trigger: HTMLElement;
  start: string;
  end: string;
  onToggle: (self: { isActive: boolean }) => void;
};

function band() {
  return document.querySelector<HTMLElement>('[data-how]')!;
}

function steps() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-how-step]'));
}

function activeIndexes() {
  return steps().flatMap((step, index) => (step.hasAttribute('data-active') ? [index] : []));
}

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = markup;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('activateStep', () => {
  it('marks only the requested step as active', () => {
    activateStep(steps(), 2);
    expect(activeIndexes()).toEqual([2]);

    activateStep(steps(), 0);
    expect(activeIndexes()).toEqual([0]);
  });

  it('clears every step for an index outside the list', () => {
    activateStep(steps(), 1);
    activateStep(steps(), -1);

    expect(activeIndexes()).toEqual([]);
  });
});

describe('trackOffset', () => {
  it('moves the number track one number per step', () => {
    expect(trackOffset(0, 4)).toBe(-0);
    expect(trackOffset(1, 4)).toBe(-25);
    expect(trackOffset(3, 4)).toBe(-75);
  });

  it('stays put when there are no numbers', () => {
    expect(trackOffset(2, 0)).toBe(0);
  });
});

describe('initHomeHow', () => {
  it('does nothing under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });

    const teardown = initHomeHow(document);

    expect(band().hasAttribute('data-live')).toBe(false);
    expect(activeIndexes()).toEqual([]);
    expect(motionMock.ScrollTrigger.create).not.toHaveBeenCalled();
    expect(() => teardown()).not.toThrow();
  });

  it('does nothing on a page without the band', () => {
    stubMatchMedia({ [REDUCE]: false });
    document.body.innerHTML = '<p>Plain</p>';

    initHomeHow(document)();

    expect(motionMock.gsap.context).not.toHaveBeenCalled();
  });

  describe('with motion allowed', () => {
    beforeEach(() => {
      stubMatchMedia({ [REDUCE]: false });
    });

    it('goes live with the first step active and a trigger per step', () => {
      initHomeHow(document);

      expect(band().hasAttribute('data-live')).toBe(true);
      expect(activeIndexes()).toEqual([0]);

      const configs = motionMock.ScrollTrigger.create.mock.calls.map(
        ([config]) => config as ToggleConfig
      );
      expect(configs.map((config) => config.trigger)).toEqual(steps());
      expect(configs[0]).toMatchObject({ start: 'top 62%', end: 'bottom 62%' });
    });

    it('activates a step and slides the number when it toggles on', () => {
      initHomeHow(document);
      const configs = motionMock.ScrollTrigger.create.mock.calls.map(
        ([config]) => config as ToggleConfig
      );

      configs[2]?.onToggle({ isActive: true });

      expect(activeIndexes()).toEqual([2]);
      expect(motionMock.gsap.to).toHaveBeenCalledWith(
        document.querySelector('[data-how-number-track]'),
        expect.objectContaining({ yPercent: -50, duration: 0.6, ease: 'power3.out' })
      );
    });

    it('ignores a step toggling off', () => {
      initHomeHow(document);
      const configs = motionMock.ScrollTrigger.create.mock.calls.map(
        ([config]) => config as ToggleConfig
      );

      configs[3]?.onToggle({ isActive: false });

      expect(activeIndexes()).toEqual([0]);
      expect(motionMock.gsap.to).not.toHaveBeenCalled();
    });

    it('scrubs the rail fill across the list', () => {
      initHomeHow(document);
      const [fill] = motionMock.gsap.fromTo.mock.calls;

      expect(fill?.[0]).toBe(document.querySelector('[data-how-rail-fill]'));
      expect(fill?.[1]).toEqual({ scaleY: 0 });
      expect(fill?.[2]).toMatchObject({
        scaleY: 1,
        scrollTrigger: { trigger: document.querySelector('[data-how-list]'), scrub: true },
      });
    });

    it('reverts to the static band on teardown', () => {
      const teardown = initHomeHow(document);

      teardown();

      expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
      expect(motionMock.gsap.killTweensOf).toHaveBeenCalled();
      expect(band().hasAttribute('data-live')).toBe(false);
      expect(activeIndexes()).toEqual([]);
    });
  });
});
