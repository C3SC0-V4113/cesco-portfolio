import { REDUCED_MOTION_QUERY } from '@/lib/motion/core';

/**
 * Runs a view's motion `init` on every `astro:page-load`, reverts it on
 * `astro:before-swap`, and rebuilds it when the reduced-motion preference
 * changes, the same lifecycle `PageMotion` gives the attribute helpers. Call
 * it once from a component's processed `<script>`: ClientRouter never re-runs
 * module scripts, and `init` must return a no-op when its hooks are absent.
 */
export function mountMotion(init: (root: ParentNode) => () => void): void {
  let teardown: (() => void) | null = null;

  function stop(): void {
    teardown?.();
    teardown = null;
  }

  function build(): void {
    stop();
    teardown = init(document);
  }

  document.addEventListener('astro:page-load', build);
  document.addEventListener('astro:before-swap', stop);
  window.matchMedia(REDUCED_MOTION_QUERY).addEventListener('change', build);
}
