import { beforeEach, describe, expect, it } from 'vitest';

import { toggleAsset } from '@/features/start/components/steps/assets-step';
import {
  clearStartDraft,
  emptyStartValues,
  readStartDraft,
  START_DRAFT_KEY,
  START_DRAFT_MAX_AGE_MS,
  START_HONEYPOT_FIELD,
  stepOfField,
  writeStartDraft,
} from '@/features/start/shared/start-form';
import { messages } from '@/i18n/messages';

describe('start draft', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips the step and the answers', () => {
    writeStartDraft(2, { ...emptyStartValues('es'), projectType: 'new', business: 'Bakery' });

    expect(readStartDraft()).toEqual({
      step: 2,
      values: expect.objectContaining({ projectType: 'new', business: 'Bakery', assets: [] }),
    });
  });

  it('never stores the token, the locale or the honeypot', () => {
    writeStartDraft(5, {
      ...emptyStartValues('en'),
      name: 'Ana',
      turnstileToken: 'secret-token',
      [START_HONEYPOT_FIELD]: 'bot',
    });

    const raw = localStorage.getItem(START_DRAFT_KEY) ?? '';
    expect(raw).toContain('Ana');
    expect(raw).not.toContain('secret-token');
    expect(raw).not.toContain('bot');
    expect(raw).not.toContain('"locale"');
  });

  it('ignores unreadable drafts', () => {
    localStorage.setItem(START_DRAFT_KEY, '{not json');
    expect(readStartDraft()).toBeNull();

    localStorage.setItem(
      START_DRAFT_KEY,
      JSON.stringify({ version: 99, savedAt: Date.now(), step: 2, values: {} })
    );
    expect(readStartDraft()).toBeNull();

    localStorage.setItem(
      START_DRAFT_KEY,
      JSON.stringify({ version: 2, savedAt: Date.now(), step: 9, values: {} })
    );
    expect(readStartDraft()).toBeNull();
  });

  it('drops individual values it does not recognize', () => {
    localStorage.setItem(
      START_DRAFT_KEY,
      JSON.stringify({
        version: 2,
        savedAt: Date.now(),
        step: 3,
        values: { projectType: 'spaceship', assets: ['brand', 'yacht'], business: 'Shop' },
      })
    );

    expect(readStartDraft()?.values).toMatchObject({
      projectType: undefined,
      assets: [],
      business: 'Shop',
      goal: '',
    });
  });

  it('drops drafts older than seven days', () => {
    const savedAt = Date.UTC(2026, 0, 1);
    writeStartDraft(2, { ...emptyStartValues('es'), business: 'Bakery' }, savedAt);

    expect(readStartDraft(savedAt + START_DRAFT_MAX_AGE_MS)).not.toBeNull();
    expect(readStartDraft(savedAt + START_DRAFT_MAX_AGE_MS + 1)).toBeNull();
    expect(localStorage.getItem(START_DRAFT_KEY)).toBeNull();
  });

  it('ignores drafts from the first draft format', () => {
    localStorage.setItem(START_DRAFT_KEY, JSON.stringify({ version: 1, step: 2, values: {} }));
    expect(readStartDraft()).toBeNull();
  });

  it('clears the draft', () => {
    writeStartDraft(1, { ...emptyStartValues('es'), name: 'Ana' });
    clearStartDraft();
    expect(readStartDraft()).toBeNull();
  });
});

describe('stepOfField', () => {
  it('maps fields to the step that owns them', () => {
    expect(stepOfField('projectType')).toBe(1);
    expect(stepOfField('currentSite')).toBe(2);
    expect(stepOfField('notes')).toBe(3);
    expect(stepOfField('goal')).toBe(4);
    expect(stepOfField('email')).toBe(5);
    expect(stepOfField('turnstileToken')).toBeUndefined();
  });
});

describe('toggleAsset', () => {
  it('adds and removes options', () => {
    expect(toggleAsset(['brand'], 'domain', true)).toEqual(['brand', 'domain']);
    expect(toggleAsset(['brand', 'domain'], 'brand', false)).toEqual(['domain']);
  });

  it('keeps "nothing yet" exclusive', () => {
    expect(toggleAsset(['brand', 'domain'], 'nothing', true)).toEqual(['nothing']);
    expect(toggleAsset(['nothing'], 'copy', true)).toEqual(['copy']);
  });
});

describe('honeypot label', () => {
  // Words that make browsers autofill a field (company, organization, …).
  const autofillTriggers =
    /compan|empresa|organi|business|negocio|firma|name|nombre|mail|correo|phone|tel|address|direcci/i;

  it.each(['es', 'en'] as const)('has no autofill trigger words in %s', (locale) => {
    expect(messages[locale].start.contact.honeypot).not.toMatch(autofillTriggers);
  });

  it('names the field with no autofill trigger words either', () => {
    expect(START_HONEYPOT_FIELD).not.toMatch(autofillTriggers);
  });
});
