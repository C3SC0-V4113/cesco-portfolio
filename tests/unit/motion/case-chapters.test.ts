import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { currentChapter, initCaseChapters, markCurrent } from '@/lib/motion/case-chapters';

const scrollToElement = vi.hoisted(() => vi.fn());
vi.mock('@/lib/motion/smooth-scroll', () => ({ scrollToElement }));

type ObserverCallback = (entries: { target: Element; isIntersecting: boolean }[]) => void;

let observe: ObserverCallback = () => {};
const disconnect = vi.fn();

class FakeIntersectionObserver {
  constructor(callback: ObserverCallback) {
    observe = callback;
  }
  observe = vi.fn();
  disconnect = disconnect;
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  document.body.innerHTML = `
    <nav data-chapters>
      <a href="#ch-1" data-chapter-link>01</a>
      <a href="#ch-2" data-chapter-link>02</a>
    </nav>
    <section id="ch-1" tabindex="-1"></section>
    <section id="ch-2" tabindex="-1"></section>
  `;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function link(id: string): HTMLAnchorElement {
  return document.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`)!;
}

function section(id: string): HTMLElement {
  return document.getElementById(id)!;
}

describe('currentChapter', () => {
  it('picks the last visible chapter in document order', () => {
    expect(currentChapter(['a', 'b', 'c'], new Set(['a', 'b']))).toBe('b');
    expect(currentChapter(['a', 'b'], new Set())).toBeUndefined();
  });
});

describe('markCurrent', () => {
  it('sets aria-current on one link and clears the rest', () => {
    const links = [link('ch-1'), link('ch-2')];

    markCurrent(links, 'ch-2');
    expect(links.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'true']);

    markCurrent(links, null);
    expect(links.map((item) => item.getAttribute('aria-current'))).toEqual([null, null]);
  });
});

describe('initCaseChapters', () => {
  it('marks the chapter whose heading entered last and keeps it while none is visible', () => {
    const teardown = initCaseChapters(document);

    observe([{ target: section('ch-1'), isIntersecting: true }]);
    expect(link('ch-1').getAttribute('aria-current')).toBe('true');

    observe([{ target: section('ch-2'), isIntersecting: true }]);
    expect(link('ch-2').getAttribute('aria-current')).toBe('true');

    observe([{ target: section('ch-1'), isIntersecting: false }]);
    expect(link('ch-2').getAttribute('aria-current')).toBe('true');

    observe([{ target: section('ch-2'), isIntersecting: false }]);
    expect(link('ch-2').getAttribute('aria-current')).toBe('true');

    teardown();
    expect(disconnect).toHaveBeenCalled();
    expect(link('ch-2').hasAttribute('aria-current')).toBe(false);
  });

  it('scrolls to the chapter, focuses it and marks its link on click', () => {
    initCaseChapters(document);

    link('ch-2').click();

    expect(scrollToElement).toHaveBeenCalledWith(section('ch-2'));
    expect(document.activeElement).toBe(section('ch-2'));
    expect(link('ch-2').getAttribute('aria-current')).toBe('true');
    expect(window.location.hash).toBe('#ch-2');
  });

  it.each(['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const)(
    'leaves a %s click to the browser',
    (modifier) => {
      initCaseChapters(document);

      const event = new MouseEvent('click', { bubbles: true, cancelable: true, [modifier]: true });
      link('ch-2').dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
      expect(scrollToElement).not.toHaveBeenCalled();
    }
  );

  it('does nothing on pages without a chapters nav', () => {
    document.body.innerHTML = '';

    expect(() => initCaseChapters(document)()).not.toThrow();
  });
});
