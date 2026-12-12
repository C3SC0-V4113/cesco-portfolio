import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

import { createProjectSchema } from '@/features/work/shared/project-schema';
import {
  chapterDraftKey,
  chaptersFromBody,
  missingTwins,
  NON_CHAPTER_DRAFT_KEYS,
} from '@/features/work/shared/projects';
import { locales } from '@/i18n/messages';

const root = path.resolve('src/content/projects');

interface CaseFile {
  id: string;
  file: string;
  frontmatter: unknown;
  body: string;
}

function readCases(): CaseFile[] {
  return locales.flatMap((locale) =>
    readdirSync(path.join(root, locale))
      .filter((name) => name.endsWith('.mdx'))
      .map((name) => {
        const file = path.join(root, locale, name);
        const source = readFileSync(file, 'utf8');
        const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source);
        if (!match) throw new Error(`${file} has no frontmatter`);
        return {
          id: `${locale}/${name.replace(/\.mdx$/, '')}`,
          file,
          frontmatter: parse(match[1]),
          body: match[2],
        };
      })
  );
}

// Stand-in for Astro's image(): a relative path to a file that must exist.
const schema = createProjectSchema(() => z.string().regex(/^\.\.?\//));
const cases = readCases();

describe('project case files', () => {
  it('include every case study in both locales', () => {
    const slugs = ['checkpoint', 'cesco-ui', 'where-is-the-focus', 'lumen'];

    expect(cases.map((entry) => entry.id)).toEqual(
      expect.arrayContaining(slugs.flatMap((slug) => [`es/${slug}`, `en/${slug}`]))
    );
  });

  it('give every case a unique order', () => {
    const orders = cases
      .filter((entry) => entry.id.startsWith('es/'))
      .map((entry) => schema.parse(entry.frontmatter).order);

    expect(new Set(orders).size).toBe(orders.length);
  });

  it.each(cases)('$id ends with its outcome chapter', ({ id, body }) => {
    const chapters = chaptersFromBody(body);

    expect(chapters.at(-1)?.title).toBe(id.startsWith('es/') ? 'Resultado' : 'Outcome');
  });

  it('give every case a twin in the other locale', () => {
    expect(missingTwins(cases.map((entry) => entry.id))).toEqual([]);
  });

  it.each(cases)('$id matches the schema and its images exist', ({ file, frontmatter }) => {
    const data = schema.parse(frontmatter);
    const images = [
      data.cover,
      data.coverDark,
      ...data.shots.flatMap((shot) => [shot.src, shot.srcDark]),
    ];

    const missing = images
      .filter((image): image is string => typeof image === 'string')
      .filter((image) => !existsSync(path.resolve(path.dirname(file), image)));
    expect(missing).toEqual([]);
  });

  it.each(cases)('$id numbers its chapters 01, 02, … in order', ({ body }) => {
    const chapters = chaptersFromBody(body);

    expect(chapters.length).toBeGreaterThan(0);
    expect(chapters.map((chapter) => chapter.number)).toEqual(
      chapters.map((_, index) => String(index + 1).padStart(2, '0'))
    );
  });

  it('flag in the body exactly the chapters the frontmatter lists as draft', () => {
    for (const entry of cases.filter((item) => item.id.startsWith('en/'))) {
      const twin = cases.find((item) => item.id === entry.id.replace(/^en\//, 'es/'));
      const chapters = chaptersFromBody(entry.body);
      const declared = schema
        .parse(entry.frontmatter)
        .draft.filter((key) => !NON_CHAPTER_DRAFT_KEYS.some((other) => other === key))
        .sort();
      const flagged = chapters
        .filter((chapter) => chapter.draft)
        .map((chapter) => chapterDraftKey(chapter.title))
        .sort();
      const twinFlagged = chaptersFromBody(twin?.body ?? '')
        .filter((chapter) => chapter.draft)
        .map((chapter) => chapter.number);

      expect({ id: entry.id, flagged }).toEqual({ id: entry.id, flagged: declared });
      expect(twinFlagged).toEqual(
        chapters.filter((chapter) => chapter.draft).map((chapter) => chapter.number)
      );
    }
  });

  it('keep the same structure and drafts in both locales', () => {
    for (const entry of cases.filter((item) => item.id.startsWith('es/'))) {
      const twin = cases.find((item) => item.id === entry.id.replace(/^es\//, 'en/'));
      const es = schema.parse(entry.frontmatter);
      const en = schema.parse(twin?.frontmatter);

      expect(chaptersFromBody(twin?.body ?? '').length).toBe(chaptersFromBody(entry.body).length);
      expect(en.draft).toEqual(es.draft);
      expect([en.order, en.status, en.featured, en.links]).toEqual([
        es.order,
        es.status,
        es.featured,
        es.links,
      ]);
    }
  });
});
