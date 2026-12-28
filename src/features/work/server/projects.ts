import { getCollection, type CollectionEntry } from 'astro:content';

import {
  nextProject,
  parseProjectId,
  projectSlug,
  projectsForLocale,
} from '@/features/work/shared/projects';

import type { Locale } from '@/i18n/messages';

export type ProjectEntry = CollectionEntry<'projects'>;

/** Every project of a locale, in grid order. */
export async function getProjects(locale: Locale): Promise<ProjectEntry[]> {
  return projectsForLocale(await getCollection('projects'), locale);
}

export async function getProject(locale: Locale, slug: string): Promise<ProjectEntry | undefined> {
  return (await getProjects(locale)).find((project) => projectSlug(project) === slug);
}

/** The case the "Next project" band points to, or `undefined` when it is the only one. */
export async function getNextProject(
  locale: Locale,
  slug: string
): Promise<ProjectEntry | undefined> {
  return nextProject(await getProjects(locale), slug);
}

let draftsReported = false;

/**
 * Logs, once per build, every case section still marked as draft, so a
 * production build never ships placeholder copy unnoticed. The draft badges
 * themselves only render in development.
 */
export async function reportDrafts(): Promise<void> {
  if (draftsReported || !import.meta.env.PROD) return;
  draftsReported = true;

  const drafts = (await getCollection('projects'))
    .filter((entry) => entry.data.draft.length > 0)
    .map((entry) => {
      const { locale, slug } = parseProjectId(entry.id);
      return `  ${locale}/${slug}: ${entry.data.draft.join(', ')}`;
    });

  if (drafts.length > 0) {
    console.warn(`[work] Case sections still marked as draft:\n${drafts.join('\n')}`);
  }
}
