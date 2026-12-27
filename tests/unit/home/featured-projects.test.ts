import { describe, expect, it } from 'vitest';

import { featuredProjects } from '@/features/home/shared/featured-projects';
import { locales } from '@/i18n/messages';

describe('featured projects', () => {
  it('lists the four projects in order, Checkpoint first', () => {
    expect(featuredProjects.map((project) => project.slug)).toEqual([
      'checkpoint',
      'cesco-ui',
      'where-is-the-focus',
      'lumen',
    ]);
  });

  it('uses unique, URL-safe slugs', () => {
    const slugs = featuredProjects.map((project) => project.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('has a title, stack line and summary in every locale', () => {
    for (const project of featuredProjects) {
      for (const locale of locales) {
        const copy = project.copy[locale];
        expect(copy.title.trim()).not.toBe('');
        expect(copy.stack.trim()).not.toBe('');
        expect(copy.summary.trim()).not.toBe('');
      }
    }
  });

  it('marks only Lumen as in progress', () => {
    const inProgress = featuredProjects
      .filter((project) => project.status === 'in-progress')
      .map((project) => project.slug);

    expect(inProgress).toEqual(['lumen']);
  });
});
