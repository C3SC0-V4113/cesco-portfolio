import type { ImageMetadata } from 'astro';

interface SiteConfig {
  name: string;
  url: string;
  github: string;
  /** Shown in the footer only when set. */
  linkedin?: string;
  /** Shown in the footer only when set. */
  cv?: string;
  /** Checkpoint, the blog behind the "Cesco" persona. */
  checkpoint: string;
  /**
   * Portrait on the About page, imported from `src/assets` so Astro optimizes
   * it. Without it the portrait box shows only its glow in production (and a
   * "your photo" placeholder in development).
   */
  photo?: ImageMetadata;
}

export const siteConfig: SiteConfig = {
  name: 'Francisco Valle',
  url: 'https://cescovalle.com',
  github: 'https://github.com/C3SC0-V4113',
  linkedin: undefined,
  cv: undefined,
  checkpoint: 'https://checkpoint.cescovalle.com',
  photo: undefined,
};
