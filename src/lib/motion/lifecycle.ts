import { REDUCED_MOTION_QUERY } from '@/lib/motion/constants';

/**
 * Runs a view's motion `init` on every `astro:page-load`, reverts it on
 * `astro:before-swap`, and rebuilds it when the reduced-motion preference
 * changes, the same lifecycle `PageMotion` gives the attribute helpers. Call
 * it once from a component's processed `<script>`: ClientRouter never re-runs
 * module scripts, and `init` must return a no-op when its hooks are absent.
 *
 * Like `buildPageMotion`, a view that throws is reported and skipped, so it
 * never breaks navigation; `PageMotion` releases the pending guard either way.
 */
export function mountMotion(init: (root: ParentNode) => () => void): void {
  let teardown: (() => void) | null = null;

  function stop(): void {
    const current = teardown;
    teardown = null;
    try {
      current?.();
    } catch (error) {
      console.error('View motion failed to tear down', error);
    }
  }

  function build(): void {
    stop();
    try {
      teardown = init(document);
    } catch (error) {
      console.error('View motion failed to build', error);
    }
  }

  document.addEventListener('astro:page-load', build);
  document.addEventListener('astro:before-swap', stop);
  window.matchMedia(REDUCED_MOTION_QUERY).addEventListener('change', build);
}
