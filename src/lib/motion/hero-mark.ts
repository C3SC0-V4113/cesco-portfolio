import { gsap } from 'gsap';

import { noop, prefersReducedMotion, withScrollTrigger } from '@/lib/motion/core';

/**
 * One-off intro of the home stage: the glow swells in and the 3D `//` mark
 * turns into its resting pose. The scroll turn and the glow drift belong to
 * the stage tuck (`initScrollShape`), which animates the outer wrappers
 * (`[data-mark-turn]`, `[data-stage-light]`); this animates the inner ones,
 * so the two never write the same properties.
 *
 * The rotation is a delta on `[data-mark-intro]`: the scene rests at
 * rotateX(8deg) rotateY(-18deg), so starting the wrapper at (12deg, -52deg)
 * reads as the sketch's rotateX(20deg) rotateY(-70deg). Opacity goes on the
 * figure, never on a preserve-3d element, which would flatten the layers.
 */
export function initHeroMark(root: ParentNode): () => void {
  if (prefersReducedMotion()) return noop;

  const glow = root.querySelector<HTMLElement>('[data-stage-glow]');
  const figure = root.querySelector<HTMLElement>('[data-hero-mark]');
  const intro = figure?.querySelector<HTMLElement>('[data-mark-intro]') ?? null;
  if (!glow && !intro) return noop;

  return withScrollTrigger(() => {
    if (glow) {
      gsap.from(glow, { opacity: 0, scale: 0.7, duration: 1.4, ease: 'power3.out' });
    }
    if (figure && intro) {
      gsap.from(figure, { opacity: 0, duration: 1.1, ease: 'power3.out' });
      gsap.from(intro, { rotationX: 12, rotationY: -52, duration: 1.1, ease: 'power3.out' });
    }
  });
}
