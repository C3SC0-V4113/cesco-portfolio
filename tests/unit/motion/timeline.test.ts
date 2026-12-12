import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { activateAllTimelineItems, initTimeline } from '@/lib/motion/timeline';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

const markup = `
  <div data-timeline>
    <span><i data-timeline-fill></i></span>
    <ol data-timeline-list>
      <li data-timeline-item data-active>2019</li>
      <li data-timeline-item data-active>2020</li>
      <li data-timeline-item data-active>2022</li>
      <li data-timeline-item data-active>2024</li>
      <li data-timeline-item data-active>Now</li>
    </ol>
  </div>
`;

type ItemTriggerConfig = {
  trigger: HTMLElement;
  start: string;
  end?: string;
  onEnter: () => void;
  onLeaveBack: () => void;
};

function items() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-timeline-item]'));
}

function activeIndexes() {
  return items().flatMap((item, index) => (item.hasAttribute('data-active') ? [index] : []));
}

function triggerConfigs() {
  return motionMock.ScrollTrigger.create.mock.calls.map(([config]) => config as ItemTriggerConfig);
}

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = markup;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('activateAllTimelineItems', () => {
  it('marks every item as active', () => {
    for (const item of items()) item.removeAttribute('data-active');

    activateAllTimelineItems(items());

    expect(activeIndexes()).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('initTimeline', () => {
  it('leaves every item active under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });

    const teardown = initTimeline(document);

    expect(activeIndexes()).toEqual([0, 1, 2, 3, 4]);
    expect(document.querySelector('[data-timeline]')?.hasAttribute('data-live')).toBe(false);
    expect(motionMock.ScrollTrigger.create).not.toHaveBeenCalled();
    expect(motionMock.gsap.fromTo).not.toHaveBeenCalled();
    expect(() => teardown()).not.toThrow();
  });

  it('does nothing on a page without a timeline', () => {
    stubMatchMedia({ [REDUCE]: false });
    document.body.innerHTML = '<p>Plain</p>';

    initTimeline(document)();

    expect(motionMock.gsap.context).not.toHaveBeenCalled();
  });

  describe('with motion allowed', () => {
    beforeEach(() => {
      stubMatchMedia({ [REDUCE]: false });
    });

    it('clears the static state and adds a trigger per item at 65%', () => {
      initTimeline(document);

      expect(activeIndexes()).toEqual([]);
      expect(document.querySelector('[data-timeline]')?.hasAttribute('data-live')).toBe(true);
      const configs = triggerConfigs();
      expect(configs.map((config) => config.trigger)).toEqual(items());
      for (const config of configs) {
        expect(config.start).toBe('top 65%');
        expect(config.end).toBeUndefined();
      }
    });

    it('keeps items active once they pass the line, in order', () => {
      initTimeline(document);
      const configs = triggerConfigs();

      configs[0]?.onEnter();
      configs[1]?.onEnter();
      expect(activeIndexes()).toEqual([0, 1]);

      configs[2]?.onEnter();
      expect(activeIndexes()).toEqual([0, 1, 2]);
    });

    it('clears an item when it scrolls back above the line', () => {
      initTimeline(document);
      const configs = triggerConfigs();
      configs[0]?.onEnter();
      configs[1]?.onEnter();

      configs[1]?.onLeaveBack();

      expect(activeIndexes()).toEqual([0]);
    });

    it('scrubs the line fill across the list', () => {
      initTimeline(document);
      const [fill] = motionMock.gsap.fromTo.mock.calls;

      expect(fill?.[0]).toBe(document.querySelector('[data-timeline-fill]'));
      expect(fill?.[1]).toEqual({ scaleY: 0 });
      expect(fill?.[2]).toMatchObject({
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.querySelector('[data-timeline-list]'),
          start: 'top 65%',
          end: 'bottom 65%',
          scrub: true,
        },
      });
    });

    it('reverts to every item active on teardown', () => {
      const teardown = initTimeline(document);
      triggerConfigs()[0]?.onEnter();

      teardown();

      expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
      expect(activeIndexes()).toEqual([0, 1, 2, 3, 4]);
      expect(document.querySelector('[data-timeline]')?.hasAttribute('data-live')).toBe(false);
    });
  });
});
