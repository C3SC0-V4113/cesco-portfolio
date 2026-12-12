import { z } from 'astro/zod';

/**
 * Frontmatter of a project case study (`src/content/projects/<locale>/<slug>.mdx`).
 *
 * The image validator is injected because Astro only hands out `image()` inside
 * the collection definition; tests pass a stand-in.
 */
export function createProjectSchema<TImage extends z.ZodType>(image: () => TImage) {
  return z.object({
    /** Project name, used on cards, breadcrumbs and the next-case band. */
    title: z.string().min(1),
    /** The case page h1. */
    headline: z.string().min(1),
    /** Mono line above the h1, e.g. "Proyecto propio · Blog con gestor de contenido". */
    eyebrow: z.string().min(1),
    /** One or two sentences: the case lede and the card summary. */
    summary: z.string().min(1),
    /** Short "what it is · main stack" line on cards. */
    stackLine: z.string().min(1),
    role: z.string().min(1),
    stack: z.array(z.string().min(1)).min(1),
    infra: z.array(z.string().min(1)),
    /** Project-specific facts shown after role, stack and infrastructure. */
    facts: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).default([]),
    status: z.enum(['live', 'in-progress']),
    links: z.object({ live: z.url().optional(), repo: z.url().optional() }).default({}),
    featured: z.boolean().default(false),
    /** Position in the work grid and the next-case cycle, ascending. */
    order: z.number().int(),
    /** Main screenshot: card media and the case screenshot band. */
    cover: image(),
    coverDark: image().optional(),
    coverAlt: z.string().min(1),
    /** Extra screenshots; `srcDark` replaces `src` under the dark theme. */
    shots: z
      .array(z.object({ src: image(), srcDark: image().optional(), alt: z.string().min(1) }))
      .default([]),
    /** Sections still waiting for the owner's input; `astro build` lists them. */
    draft: z.array(z.string().min(1)).default([]),
  });
}
