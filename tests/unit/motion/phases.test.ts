import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { activateAllPhases, initPhases } from '@/lib/motion/phases';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

const markup = `
  <div data-phases>
    <div><span data-phases-rail-fill></span></div>
    <ol data-phases-list>
      <li data-phase data-active>One</li>
      <li data-phase data-active>Two</li>
      <li data-phase data-active>Three</li>
      <li data-phase data-active>Four</li>
    </ol>
  </div>
`;

type ToggleConfig = {
  trigger: HTMLElement;
  start: string;
  end: string;
  onToggle: (self: { isActive: boolean }) => void;
};

function phases() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-phase]'));
}

function activeIndexes() {
  return phases().flatMap((phase, index) => (phase.hasAttribute('data-active') ? [index] : []));
}

function toggleConfigs() {
  return motionMock.ScrollTrigger.create.mock.calls.map(([config]) => config as ToggleConfig);
}

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = markup;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('activateAllPhases', () => {
  it('marks every phase as active', () => {
    for (const phase of phases()) phase.removeAttribute('data-active');

    activateAllPhases(phases());

    expect(activeIndexes()).toEqual([0, 1, 2, 3]);
  });
});

describe('initPhases', () => {
  it('leaves every phase active under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });

    const teardown = initPhases(document);

    expect(activeIndexes()).toEqual([0, 1, 2, 3]);
    expect(document.querySelector('[data-phases]')?.hasAttribute('data-live')).toBe(false);
    expect(motionMock.ScrollTrigger.create).not.toHaveBeenCalled();
    expect(motionMock.gsap.fromTo).not.toHaveBeenCalled();
    expect(() => teardown()).not.toThrow();
  });

  it('does nothing on a page without phases', () => {
    stubMatchMedia({ [REDUCE]: false });
    document.body.innerHTML = '<p>Plain</p>';

    initPhases(document)();

    expect(motionMock.gsap.context).not.toHaveBeenCalled();
  });

  describe('with motion allowed', () => {
    beforeEach(() => {
      stubMatchMedia({ [REDUCE]: false });
    });

    it('clears the static state and adds a trigger per phase at 60%', () => {
      initPhases(document);

      expect(activeIndexes()).toEqual([]);
      expect(document.querySelector('[data-phases]')?.hasAttribute('data-live')).toBe(true);
      const configs = toggleConfigs();
      expect(configs.map((config) => config.trigger)).toEqual(phases());
      for (const config of configs) {
        expect(config).toMatchObject({ start: 'top 60%', end: 'bottom 60%' });
      }
    });

    it('activates a phase while it crosses the line and clears it after', () => {
      initPhases(document);
      const configs = toggleConfigs();

      configs[1]?.onToggle({ isActive: true });
      expect(activeIndexes()).toEqual([1]);

      configs[1]?.onToggle({ isActive: false });
      configs[2]?.onToggle({ isActive: true });
      expect(activeIndexes()).toEqual([2]);
    });

    it('scrubs the rail fill across the list', () => {
      initPhases(document);
      const [fill] = motionMock.gsap.fromTo.mock.calls;

      expect(fill?.[0]).toBe(document.querySelector('[data-phases-rail-fill]'));
      expect(fill?.[1]).toEqual({ scaleY: 0 });
      expect(fill?.[2]).toMatchObject({
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.querySelector('[data-phases-list]'),
          start: 'top 60%',
          end: 'bottom 60%',
          scrub: true,
        },
      });
    });

    it('reverts to every phase active on teardown', () => {
      const teardown = initPhases(document);
      toggleConfigs()[0]?.onToggle({ isActive: true });

      teardown();

      expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
      expect(activeIndexes()).toEqual([0, 1, 2, 3]);
      expect(document.querySelector('[data-phases]')?.hasAttribute('data-live')).toBe(false);
    });
  });
});
