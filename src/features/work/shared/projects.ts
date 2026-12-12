import { locales, type Locale } from '@/i18n/messages';
import { localizedPath } from '@/i18n/routes';

/**
 * Pure helpers over project entries, kept free of `astro:content` so they can
 * be unit tested. `server/projects.ts` feeds them the collection.
 */

/** The minimum a helper needs from a collection entry. */
export interface ProjectLike {
  id: string;
  data: { order: number; title: string };
}

/** Splits a collection id (`es/checkpoint`) into its locale and slug. */
export function parseProjectId(id: string): { locale: Locale; slug: string } {
  const [locale, ...rest] = id.split('/');
  const slug = rest.join('/');
  if (!locales.some((known) => known === locale) || slug === '') {
    throw new Error(`Project id "${id}" must look like <locale>/<slug>.`);
  }
  return { locale: locale as Locale, slug };
}

export function projectSlug(project: ProjectLike): string {
  return parseProjectId(project.id).slug;
}

/** Entries of one locale, in grid order (ascending `order`, then title). */
export function projectsForLocale<T extends ProjectLike>(
  entries: readonly T[],
  locale: Locale
): T[] {
  return entries
    .filter((entry) => parseProjectId(entry.id).locale === locale)
    .sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

/**
 * The project after `slug` in grid order, wrapping to the first. Returns
 * `undefined` when there is no other project to point to.
 */
export function nextProject<T extends ProjectLike>(
  ordered: readonly T[],
  slug: string
): T | undefined {
  if (ordered.length < 2) return undefined;
  const index = ordered.findIndex((project) => projectSlug(project) === slug);
  if (index === -1) return undefined;
  return ordered[(index + 1) % ordered.length];
}

/** Ids that exist in one locale but not in the other, e.g. `en/lumen` when only Spanish has it. */
export function missingTwins(ids: readonly string[]): string[] {
  const parsed = ids.map(parseProjectId);
  const missing: string[] = [];
  for (const { locale, slug } of parsed) {
    for (const other of locales) {
      if (
        other !== locale &&
        !parsed.some((entry) => entry.locale === other && entry.slug === slug)
      ) {
        missing.push(`${other}/${slug}`);
      }
    }
  }
  return [...new Set(missing)].sort();
}

/** Case page URL: `/trabajo/<slug>/` or `/en/work/<slug>/`. */
export function projectPath(locale: Locale, slug: string): string {
  return `${localizedPath('work', locale)}${slug}/`;
}

export interface ChapterLink {
  id: string;
  number: string;
  title: string;
  /** The tag has a `draft` attribute: its copy still waits for the owner. */
  draft: boolean;
}

/**
 * Frontmatter `draft` keys that name something other than a chapter. Every
 * other key is the slug of a draft chapter's English title ("Outcome" → `outcome`).
 */
export const NON_CHAPTER_DRAFT_KEYS = ['screenshots'] as const;

/** `draft` key of a chapter from its English title: "Problem" → `problem`. */
export function chapterDraftKey(englishTitle: string): string {
  return englishTitle
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function chapterId(n: number): string {
  return `ch-${n}`;
}

export function chapterNumber(n: number): string {
  return String(n).padStart(2, '0');
}

const CHAPTER_TAG = /<Chapter\b([^>]*)>/g;

/**
 * Reads the chapter index of a case from its MDX source: every
 * `<Chapter n={1} title="Problema">` tag, in order. The page builds the
 * chapters nav from it, so the nav and the body can never disagree.
 */
export function chaptersFromBody(body: string): ChapterLink[] {
  return Array.from(body.matchAll(CHAPTER_TAG), ([, attributes]) => {
    const n = /\bn=\{(\d+)\}/.exec(attributes)?.[1];
    const title = /\btitle="([^"]+)"/.exec(attributes)?.[1];
    if (!n || !title) {
      throw new Error(`A <Chapter> needs n={…} and title="…": <Chapter${attributes}>`);
    }
    return {
      id: chapterId(Number(n)),
      number: chapterNumber(Number(n)),
      title,
      // Quoted values are blanked first so a title containing "draft" never counts.
      draft: /(^|\s)draft(?!=\{false\})(\s|=|\/|$)/.test(attributes.replace(/"[^"]*"/g, '""')),
    };
  });
}

/** Labels under a card title: every project is the owner's own; some are still in progress. */
export function projectLabels(
  status: 'live' | 'in-progress',
  t: { ownProject: string; inProgress: string }
): string[] {
  return status === 'in-progress' ? [t.ownProject, t.inProgress] : [t.ownProject];
}
