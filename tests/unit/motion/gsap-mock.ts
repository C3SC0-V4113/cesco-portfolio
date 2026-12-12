import { vi } from 'vitest';

/**
 * A recording stand-in for GSAP and ScrollTrigger. The helpers are thin
 * declarations over GSAP, so the tests assert what they ask GSAP for and that
 * their teardowns revert it, not how GSAP renders it.
 */
function createGsapMock() {
  const timelineCalls: { method: string; args: unknown[] }[] = [];
  const contextReverts: ReturnType<typeof vi.fn>[] = [];
  const matchMediaReverts: ReturnType<typeof vi.fn>[] = [];
  const mediaQueries: string[] = [];

  function makeTimeline(config: unknown) {
    timelineCalls.push({ method: 'timeline', args: [config] });
    const timeline = {
      from: vi.fn((...args: unknown[]) => record('from', args)),
      fromTo: vi.fn((...args: unknown[]) => record('fromTo', args)),
      to: vi.fn((...args: unknown[]) => record('to', args)),
    };
    function record(method: string, args: unknown[]) {
      timelineCalls.push({ method, args });
      return timeline;
    }
    return timeline;
  }

  const gsap = {
    registerPlugin: vi.fn(),
    context: vi.fn((build: () => void) => {
      build();
      const revert = vi.fn();
      contextReverts.push(revert);
      return { revert };
    }),
    matchMedia: vi.fn(() => {
      const revert = vi.fn();
      matchMediaReverts.push(revert);
      return {
        add: vi.fn((query: string, build: () => void) => {
          mediaQueries.push(query);
          build();
        }),
        revert,
      };
    }),
    timeline: vi.fn(makeTimeline),
    from: vi.fn(),
    fromTo: vi.fn(),
    to: vi.fn(),
    set: vi.fn(),
    killTweensOf: vi.fn(),
    ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  };

  const ScrollTrigger = {
    maxScroll: vi.fn(() => 2000),
    create: vi.fn(),
    update: vi.fn(),
    refresh: vi.fn(),
    getAll: vi.fn(() => []),
  };

  function reset() {
    timelineCalls.length = 0;
    contextReverts.length = 0;
    matchMediaReverts.length = 0;
    mediaQueries.length = 0;
    vi.clearAllMocks();
  }

  return {
    gsap,
    ScrollTrigger,
    timelineCalls,
    contextReverts,
    matchMediaReverts,
    mediaQueries,
    reset,
  };
}

/**
 * One shared instance, so `vi.mock` factories (hoisted above every import) can
 * reach it with a dynamic import: `vi.mock('gsap', () => import('./gsap-mock'))`
 * wires `gsap`, and the `gsap/ScrollTrigger` mock wires `ScrollTrigger`.
 */
export const motionMock = createGsapMock();
export const { gsap, ScrollTrigger } = motionMock;

/** jsdom has no matchMedia; answer the queries the helpers ask about. */
export function stubMatchMedia(matches: Record<string, boolean>): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: matches[query] ?? false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  );
}
