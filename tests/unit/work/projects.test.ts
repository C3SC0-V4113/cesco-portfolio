import { describe, expect, it } from 'vitest';

import {
  chapterDraftKey,
  chaptersFromBody,
  missingTwins,
  nextProject,
  parseProjectId,
  projectLabels,
  projectPath,
  projectsForLocale,
} from '@/features/work/shared/projects';

function entry(id: string, order: number, title = id) {
  return { id, data: { order, title } };
}

describe('parseProjectId', () => {
  it('splits the locale folder from the slug', () => {
    expect(parseProjectId('es/checkpoint')).toEqual({ locale: 'es', slug: 'checkpoint' });
    expect(parseProjectId('en/where-is-the-focus')).toEqual({
      locale: 'en',
      slug: 'where-is-the-focus',
    });
  });

  it('rejects ids outside a locale folder', () => {
    expect(() => parseProjectId('checkpoint')).toThrow(/<locale>\/<slug>/);
    expect(() => parseProjectId('fr/checkpoint')).toThrow();
  });
});

describe('projectsForLocale', () => {
  it('keeps one locale and sorts by order, then title', () => {
    const entries = [
      entry('es/lumen', 3),
      entry('en/checkpoint', 1),
      entry('es/checkpoint', 1),
      entry('es/b-site', 2, 'B'),
      entry('es/a-site', 2, 'A'),
    ];

    expect(projectsForLocale(entries, 'es').map((project) => project.id)).toEqual([
      'es/checkpoint',
      'es/a-site',
      'es/b-site',
      'es/lumen',
    ]);
  });
});

describe('nextProject', () => {
  const ordered = [entry('es/a', 1), entry('es/b', 2), entry('es/c', 3)];

  it('returns the following project and wraps after the last', () => {
    expect(nextProject(ordered, 'a')?.id).toBe('es/b');
    expect(nextProject(ordered, 'c')?.id).toBe('es/a');
  });

  it('has nothing to point to with a single project or an unknown slug', () => {
    expect(nextProject([entry('es/a', 1)], 'a')).toBeUndefined();
    expect(nextProject(ordered, 'missing')).toBeUndefined();
  });
});

describe('missingTwins', () => {
  it('is empty when every slug exists in both locales', () => {
    expect(missingTwins(['es/a', 'en/a', 'es/b', 'en/b'])).toEqual([]);
  });

  it('names the missing translation', () => {
    expect(missingTwins(['es/a', 'en/a', 'es/b', 'en/c'])).toEqual(['en/b', 'es/c']);
  });
});

describe('projectPath', () => {
  it('builds the localized case URL', () => {
    expect(projectPath('es', 'checkpoint')).toBe('/trabajo/checkpoint/');
    expect(projectPath('en', 'checkpoint')).toBe('/en/work/checkpoint/');
  });
});

describe('projectLabels', () => {
  const t = { ownProject: 'Own', inProgress: 'WIP' };

  it('adds the in-progress label only when the project is in progress', () => {
    expect(projectLabels('live', t)).toEqual(['Own']);
    expect(projectLabels('in-progress', t)).toEqual(['Own', 'WIP']);
  });
});

describe('chaptersFromBody', () => {
  it('reads every chapter tag in order', () => {
    const body = `
<Chapter n={1} title="Problema" draft>
text
</Chapter>

<Chapter title="Decisiones" n={2}>
</Chapter>`;

    expect(chaptersFromBody(body)).toEqual([
      { id: 'ch-1', number: '01', title: 'Problema', draft: true },
      { id: 'ch-2', number: '02', title: 'Decisiones', draft: false },
    ]);
  });

  it('reads draft only from the attribute, never from a title or draft={false}', () => {
    const body = `<Chapter n={1} title="My draft notes">
<Chapter n={2} title="B" draft={false}>
<Chapter n={3} title="C" draft={true}>
<Chapter draft n={4} title="D">`;

    expect(chaptersFromBody(body).map((chapter) => chapter.draft)).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });

  it('fails loudly on a chapter without a number or title', () => {
    expect(() => chaptersFromBody('<Chapter title="Sin número">')).toThrow(/n=\{…\}/);
  });
});

describe('chapterDraftKey', () => {
  it('slugs the English chapter title', () => {
    expect(chapterDraftKey('Outcome')).toBe('outcome');
    expect(chapterDraftKey('Design system')).toBe('design-system');
  });
});
