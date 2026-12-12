import { scrollToElement } from '@/lib/motion/smooth-scroll';

const CURRENT = 'aria-current';

/**
 * The chapter being read: of the chapters that intersect the top 40% of the
 * viewport, the last in document order, i.e. the one whose heading most
 * recently crossed that line. Taking the first would keep the previous
 * chapter current while its last lines (or the scroll margin above a chapter
 * jumped to) are still in the band. `undefined` when none is (keep the last).
 */
export function currentChapter<T>(chapters: readonly T[], visible: ReadonlySet<T>): T | undefined {
  return chapters.findLast((chapter) => visible.has(chapter));
}

/** Sets `aria-current="true"` on the link to `id` and clears the others. */
export function markCurrent(links: readonly HTMLAnchorElement[], id: string | null): void {
  for (const link of links) {
    if (id !== null && link.hash === `#${id}`) link.setAttribute(CURRENT, 'true');
    else link.removeAttribute(CURRENT);
  }
}

/**
 * Case chapters nav. An IntersectionObserver marks the chapter being read; a
 * click scrolls to the chapter through Lenis when it runs (instantly under
 * reduced motion) and moves focus there. This is state, not decoration, so it
 * also runs under reduced motion.
 */
export function initCaseChapters(root: ParentNode): () => void {
  const nav = root.querySelector<HTMLElement>('[data-chapters]');
  if (!nav || typeof IntersectionObserver === 'undefined') return () => {};

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]'));
  const chapters = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((chapter): chapter is HTMLElement => chapter !== null);
  if (chapters.length === 0) return () => {};

  const visible = new Set<Element>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      const current = currentChapter(chapters, visible);
      if (current) markCurrent(links, current.id);
    },
    { rootMargin: '0px 0px -60% 0px' }
  );
  for (const chapter of chapters) observer.observe(chapter);

  function onClick(event: MouseEvent): void {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      '[data-chapter-link]'
    );
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) return;

    event.preventDefault();
    scrollToElement(target);
    target.focus({ preventScroll: true });
    history.replaceState(history.state, '', link.hash);
    markCurrent(links, target.id);
  }
  nav.addEventListener('click', onClick);

  return () => {
    observer.disconnect();
    nav.removeEventListener('click', onClick);
    markCurrent(links, null);
  };
}
