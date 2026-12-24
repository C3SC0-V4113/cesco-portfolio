import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MOTION_PENDING_ATTRIBUTE, MOTION_PENDING_TIMER_KEY } from '@/lib/motion/constants';
import { initEnter } from '@/lib/motion/enter';
import { buildPageMotion } from '@/lib/motion/page-motion';
import { initParallax, SPEED_QUERY } from '@/lib/motion/parallax';
import { initReveal, revealStart } from '@/lib/motion/reveal';
import { initScrollShape } from '@/lib/motion/scroll-shape';

import { motionMock, stubMatchMedia } from './gsap-mock';

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));

const REDUCE = '(prefers-reduced-motion: reduce)';

const markup = `
  <h1 data-motion="enter">
    <span><span data-mask-inner>Line one</span></span>
    <span><span data-mask-inner>Line two</span></span>
  </h1>
  <p data-motion-lede>Lede</p>
  <h2 data-motion="reveal"><span><span data-mask-inner>Section</span></span></h2>
  <ul data-motion="rise"><li>One</li><li>Two</li></ul>
  <div><span data-speed="0.12">01</span></div>
  <div><img data-parallax alt="" /></div>
  <div><img data-parallax-media alt="" /></div>
  <section data-scroll="tuck">
    <div data-stage-light></div>
    <div data-mark-turn></div>
  </section>
  <section data-scroll="open"></section>
`;

const helpers = [
  ['initEnter', initEnter],
  ['initReveal', initReveal],
  ['initParallax', initParallax],
  ['initScrollShape', initScrollShape],
] as const;

function gsapCallCount(): number {
  const { gsap } = motionMock;
  return (
    gsap.context.mock.calls.length +
    gsap.matchMedia.mock.calls.length +
    gsap.timeline.mock.calls.length +
    gsap.from.mock.calls.length +
    gsap.fromTo.mock.calls.length +
    gsap.to.mock.calls.length
  );
}

beforeEach(() => {
  motionMock.reset();
  document.body.innerHTML = markup;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute(MOTION_PENDING_ATTRIBUTE);
});

describe('under reduced motion', () => {
  beforeEach(() => {
    stubMatchMedia({ [REDUCE]: true, [SPEED_QUERY]: true });
  });

  it.each(helpers)('%s asks GSAP for nothing and returns a safe teardown', (_name, init) => {
    const teardown = init(document);

    expect(gsapCallCount()).toBe(0);
    expect(() => teardown()).not.toThrow();
  });

  it('buildPageMotion still releases the pending guard', () => {
    document.documentElement.setAttribute(MOTION_PENDING_ATTRIBUTE, '');

    buildPageMotion(document);

    expect(document.documentElement.hasAttribute(MOTION_PENDING_ATTRIBUTE)).toBe(false);
    expect(gsapCallCount()).toBe(0);
  });
});

describe('with motion allowed', () => {
  beforeEach(() => {
    stubMatchMedia({ [REDUCE]: false, [SPEED_QUERY]: true });
  });

  it.each(helpers)('%s does nothing on a page without its hooks', (_name, init) => {
    document.body.innerHTML = '<p>Plain</p>';

    init(document)();

    expect(gsapCallCount()).toBe(0);
  });

  it('initEnter raises the mask lines, then the lede', () => {
    const teardown = initEnter(document);
    const [timeline, lines, lede] = motionMock.timelineCalls;

    expect(timeline?.args[0]).toEqual({ defaults: { ease: 'power4.out' } });
    expect(lines?.method).toBe('from');
    expect(lines?.args[0]).toHaveLength(2);
    expect(lines?.args[1]).toEqual({ yPercent: 110, duration: 0.9, stagger: 0.08 });
    expect(lede?.args[1]).toEqual({ y: 14, opacity: 0, duration: 0.6 });
    expect(lede?.args[2]).toBe('-=0.6');

    teardown();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });

  it('initReveal plays headings and lists once', () => {
    const teardown = initReveal(document);
    const [heading, list] = motionMock.gsap.from.mock.calls;

    expect(heading?.[1]).toMatchObject({ yPercent: 105, scrollTrigger: { once: true } });
    expect(list?.[1]).toMatchObject({ y: 28, scrollTrigger: { once: true } });

    teardown();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });

  it('initParallax scales data-speed travel and reverts both layers', () => {
    const teardown = initParallax(document);
    const calls = motionMock.gsap.fromTo.mock.calls;
    const speed = calls.find(([target]) => (target as HTMLElement).hasAttribute('data-speed'));
    const portrait = calls.find(([target]) =>
      (target as HTMLElement).hasAttribute('data-parallax')
    );

    expect(motionMock.mediaQueries).toEqual([SPEED_QUERY]);
    expect(speed?.[1]).toEqual({ y: 0.12 * 220 });
    expect(speed?.[2]).toMatchObject({ y: -0.12 * 220, scrollTrigger: { scrub: true } });
    expect(portrait?.[2]).toMatchObject({ yPercent: 8 });
    expect(calls).toHaveLength(3);

    teardown();
    expect(motionMock.matchMediaReverts[0]).toHaveBeenCalledOnce();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });

  it('initScrollShape tucks the stage and opens bands', () => {
    const teardown = initScrollShape(document);
    const methods = motionMock.timelineCalls.map((call) => call.method);
    const [band] = motionMock.gsap.fromTo.mock.calls;

    expect(methods).toEqual(['timeline', 'fromTo', 'to', 'to']);
    expect(motionMock.timelineCalls[1]?.args[2]).toMatchObject({ scale: 0.94, borderRadius: 28 });
    expect(band?.[2]).toMatchObject({ scale: 1, borderRadius: 0 });

    const end = (band?.[2] as { scrollTrigger: { end: () => number } }).scrollTrigger.end;
    expect(end()).toBeLessThanOrEqual(2000);

    teardown();
    expect(motionMock.contextReverts[0]).toHaveBeenCalledOnce();
  });

  it('buildPageMotion releases the guard and reverts every helper', () => {
    const clearTimeout = vi.spyOn(window, 'clearTimeout');
    window[MOTION_PENDING_TIMER_KEY] = 42;
    document.documentElement.setAttribute(MOTION_PENDING_ATTRIBUTE, '');

    const teardown = buildPageMotion(document);

    expect(document.documentElement.hasAttribute(MOTION_PENDING_ATTRIBUTE)).toBe(false);
    // The head bootstrap's safety timer is cancelled with the hold.
    expect(clearTimeout).toHaveBeenCalledWith(42);
    teardown();
    for (const revert of [...motionMock.contextReverts, ...motionMock.matchMediaReverts]) {
      expect(revert).toHaveBeenCalledOnce();
    }
    expect(motionMock.contextReverts).toHaveLength(4);
  });

  it('buildPageMotion keeps and reverts the helpers that built when one throws', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const realContext = motionMock.gsap.context.getMockImplementation();
    // The second context is initReveal's.
    motionMock.gsap.context.mockImplementationOnce(realContext!).mockImplementationOnce(() => {
      throw new Error('broken section');
    });
    document.documentElement.setAttribute(MOTION_PENDING_ATTRIBUTE, '');

    const teardown = buildPageMotion(document);

    expect(document.documentElement.hasAttribute(MOTION_PENDING_ATTRIBUTE)).toBe(false);
    expect(error).toHaveBeenCalledOnce();
    expect(motionMock.contextReverts).toHaveLength(3);

    teardown();
    for (const revert of [...motionMock.contextReverts, ...motionMock.matchMediaReverts]) {
      expect(revert).toHaveBeenCalledOnce();
    }
  });

  it('buildPageMotion also builds the home mark and how band when their hooks exist', () => {
    document.body.innerHTML = `
      <div data-stage-glow></div>
      <figure data-hero-mark><div data-mark-turn><div data-mark-intro></div></div></figure>
      <section data-how><ol data-how-list><li data-how-step></li><li data-how-step></li></ol></section>
    `;

    const teardown = buildPageMotion(document);

    const intro = document.querySelector('[data-mark-intro]');
    expect(motionMock.gsap.from).toHaveBeenCalledWith(intro, expect.anything());
    expect(motionMock.ScrollTrigger.create).toHaveBeenCalledTimes(2);
    expect(document.querySelector('[data-how]')?.hasAttribute('data-live')).toBe(true);

    teardown();
    expect(document.querySelector('[data-how]')?.hasAttribute('data-live')).toBe(false);
  });

  it('revealStart uses the viewport line, clamped to the end of the page', () => {
    vi.stubGlobal('innerHeight', 1000);
    const element = document.createElement('h2');
    const at = (top: number) => {
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
      return revealStart(element, 0.9)();
    };

    // maxScroll is 2000 in the mock: high on the page, 'top 90%' applies.
    expect(at(1500)).toBe(600);
    // In the last screen, the line is never reached; start just before the end.
    expect(at(2950)).toBe(1999);
  });
});
