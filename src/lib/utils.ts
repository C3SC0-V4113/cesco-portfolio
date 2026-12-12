import { createCn } from 'cn/config';

/**
 * The custom `--text-*` font-size tokens declared in `src/styles/global.css`
 * `@theme`. The class merger only knows Tailwind's default scale, so without
 * this list it reads `text-control` as a text colour and drops the real colour
 * next to it (`text-primary-foreground text-control` → `text-control`). A unit
 * test keeps the list in step with the stylesheet.
 */
export const fontSizeTokens = [
  'body-lg',
  'callout',
  'code',
  'control',
  'deco-band',
  'deco-cta',
  'display-about',
  'display-case',
  'display-cta',
  'display-hero',
  'display-next',
  'display-number',
  'display-page',
  'display-phase',
  'eyebrow',
  'heading-band',
  'heading-card',
  'heading-chapter',
  'heading-item',
  'heading-section',
  'heading-step',
  'label',
  'lede',
  'meta',
  'metric',
  'wordmark',
] as const;

/** The other custom `@theme` scales the merger would misread the same way. */
export const themeTokens = {
  shadow: ['surface', 'deck'],
  tracking: ['display'],
  perspective: ['mark'],
} as const;

/**
 * Joins class names (clsx-style) and resolves Tailwind conflicts, aware of the
 * project's theme tokens. Import it from here, never from `cn` directly.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: [...fontSizeTokens],
      shadow: [...themeTokens.shadow],
      tracking: [...themeTokens.tracking],
      perspective: [...themeTokens.perspective],
    },
  },
});
