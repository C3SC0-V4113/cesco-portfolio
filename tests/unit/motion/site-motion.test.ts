import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MOTION_PENDING_ATTRIBUTE } from '@/lib/motion/constants';
import { buildPageMotion } from '@/lib/motion/page-motion';
import { mountSiteMotion } from '@/lib/motion/site-motion';
import {
  destroySmoothScroll,
  initSmoothScroll,
  syncScrollPosition,
} from '@/lib/motion/smooth-scroll';

import { motionMock, stubMatchMedia } from './gsap-mock';

const REDUCE = '(prefers-reduced-motion: reduce)';

const teardown = vi.hoisted(() => ({ revert: vi.fn() }));

vi.mock('gsap', () => import('./gsap-mock'));
vi.mock('gsap/ScrollTrigger', () => import('./gsap-mock'));
vi.mock('@/lib/motion/page-motion', () => ({
  buildPageMotion: vi.fn(() => teardown.revert),
}));
vi.mock('@/lib/motion/smooth-scroll', () => ({
  destroySmoothScroll: vi.fn(),
  initSmoothScroll: vi.fn(),
  syncScrollPosition: vi.fn(),
}));

function swapTo(): Document {
  const incoming = document.implementation.createHTMLDocument();
  document.dispatchEvent(Object.assign(new Event('astro:before-swap'), { newDocument: incoming }));
  return incoming;
}

describe('site motion', () => {
  beforeEach(() => {
    motionMock.reset();
    // Reverts whatever the previous test built, through the mounted listeners.
    swapTo();
    vi.clearAllMocks();
  });

  it('builds page motion, then starts smooth scroll and measures, on page load', () => {
    stubMatchMedia({ [REDUCE]: false });
    mountSiteMotion();
    mountSiteMotion();

    document.dispatchEvent(new Event('astro:page-load'));

    expect(buildPageMotion).toHaveBeenCalledExactlyOnceWith(document);
    expect(initSmoothScroll).toHaveBeenCalledOnce();
    expect(motionMock.ScrollTrigger.refresh).toHaveBeenCalledOnce();
  });

  it('reverts the page and holds the incoming entrance on a navigation', () => {
    stubMatchMedia({ [REDUCE]: false });
    mountSiteMotion();
    document.dispatchEvent(new Event('astro:page-load'));

    const incoming = swapTo();
    document.dispatchEvent(new Event('astro:after-swap'));

    expect(teardown.revert).toHaveBeenCalledOnce();
    expect(destroySmoothScroll).toHaveBeenCalled();
    expect(incoming.documentElement.hasAttribute(MOTION_PENDING_ATTRIBUTE)).toBe(true);
    expect(syncScrollPosition).toHaveBeenCalledOnce();
  });

  it('keeps smooth scroll off and never holds the page under reduced motion', () => {
    stubMatchMedia({ [REDUCE]: true });
    mountSiteMotion();

    document.dispatchEvent(new Event('astro:page-load'));
    const incoming = swapTo();

    expect(buildPageMotion).toHaveBeenCalledOnce();
    expect(initSmoothScroll).not.toHaveBeenCalled();
    expect(destroySmoothScroll).toHaveBeenCalled();
    expect(incoming.documentElement.hasAttribute(MOTION_PENDING_ATTRIBUTE)).toBe(false);
  });
});
