import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';

import { createProjectSchema } from '@/features/work/shared/project-schema';

/**
 * Case studies, one MDX file per locale with the same file name (the slug):
 * `src/content/projects/es/checkpoint.mdx` ↔ `src/content/projects/en/checkpoint.mdx`.
 * Entry ids are `<locale>/<slug>`.
 */
const projects = defineCollection({
  loader: glob({ pattern: '{es,en}/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) => createProjectSchema(image),
});

export const collections = { projects };
