import type { Locale } from '@/i18n/messages';

/**
 * Placeholder data for the home "Selected work" grid until the projects
 * content collection exists. The summaries are drafts for the owner to review;
 * the collection replaces this file, with the same slugs and order.
 */

export type ProjectStatus = 'live' | 'in-progress';

interface ProjectCopy {
  title: string;
  /** Short "what it is · main stack" line under the title. */
  stack: string;
  summary: string;
}

export interface FeaturedProject {
  /** Case page slug, the same in every locale: `/trabajo/<slug>/`, `/en/work/<slug>/`. */
  slug: string;
  status: ProjectStatus;
  copy: Record<Locale, ProjectCopy>;
}

export const featuredProjects = [
  {
    slug: 'checkpoint',
    status: 'live',
    copy: {
      es: {
        title: 'Checkpoint',
        stack: 'Blog y gestor propio · Astro · Cloudflare',
        summary:
          'Mi blog de análisis de videojuegos, en español e inglés, con el panel donde escribo, reviso y publico.',
      },
      en: {
        title: 'Checkpoint',
        stack: 'Blog with its own CMS · Astro · Cloudflare',
        summary:
          'My video game analysis blog, in Spanish and English, with the dashboard where I write, review and publish.',
      },
    },
  },
  {
    slug: 'cesco-ui',
    status: 'live',
    copy: {
      es: {
        title: 'cesco-ui',
        stack: 'Registro de componentes · Next.js · shadcn',
        summary:
          'Un registro de componentes shadcn pensado para funcionar sobre Base UI, Radix y React Aria.',
      },
      en: {
        title: 'cesco-ui',
        stack: 'Component registry · Next.js · shadcn',
        summary: 'A shadcn component registry designed to work on Base UI, Radix and React Aria.',
      },
    },
  },
  {
    slug: 'where-is-the-focus',
    status: 'live',
    copy: {
      es: {
        title: 'Dónde está el foco',
        stack: 'Sitio bilingüe · Astro · Accesibilidad',
        summary:
          'Laboratorios sobre el foco visible como parte del diseño: anillos de foco, focus-visible y foco tapado.',
      },
      en: {
        title: 'Where is the focus',
        stack: 'Bilingual site · Astro · Accessibility',
        summary:
          'Labs about visible focus as part of design: focus rings, focus-visible and obscured focus.',
      },
    },
  },
  {
    slug: 'lumen',
    status: 'in-progress',
    copy: {
      es: {
        title: 'Lumen',
        stack: 'Sitio y gestor privado · Astro · Cloudflare',
        summary:
          'La base del sitio de un estudio independiente de videojuegos, con su propio gestor de contenido.',
      },
      en: {
        title: 'Lumen',
        stack: 'Site and private CMS · Astro · Cloudflare',
        summary:
          'The foundation of an independent game studio website, with its own content management system.',
      },
    },
  },
] as const satisfies readonly FeaturedProject[];
