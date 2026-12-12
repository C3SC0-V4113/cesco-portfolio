import { z } from 'zod';

import { type Locale } from '@/i18n/messages';

import {
  assetOptions,
  projectTypes,
  START_HONEYPOT_FIELD,
  START_LIMITS,
  startActionInputSchema,
  startStepFields,
  startSteps,
  type StartStep,
} from './start-schema';

export { START_HONEYPOT_FIELD };

/**
 * Client-side helpers for the Start wizard: the form's value types, its empty
 * state and the localStorage draft. Validation itself is the shared schema.
 */

/**
 * The wizard validates with `startActionInputSchema`: it matches
 * `startSubmissionSchema` field for field, except that a filled honeypot is
 * left for the server to answer with a fake success. A person whose browser
 * autofilled the hidden field would otherwise be stuck behind an error they
 * cannot see.
 */
export const startFormSchema = startActionInputSchema;

export type StartFormValues = z.input<typeof startFormSchema>;
export type StartFormOutput = z.output<typeof startFormSchema>;
export type StartFieldName = keyof StartFormValues;

/** What a draft or a reset fills the form with. `projectType` stays unset. */
export type StartFormDefaults = Omit<StartFormValues, 'projectType'> & {
  projectType?: StartFormValues['projectType'];
};

export const START_TOTAL_STEPS = startSteps.length;

export function emptyStartValues(locale: Locale): StartFormDefaults {
  return {
    projectType: undefined,
    business: '',
    audience: '',
    currentSite: '',
    assets: [],
    notes: '',
    goal: '',
    name: '',
    email: '',
    locale,
    turnstileToken: '',
    [START_HONEYPOT_FIELD]: '',
  };
}

const stepEntries = startSteps.map((step) => [step, startStepFields[step]] as const);

/** The step that owns a field, or `undefined` for the token, locale and honeypot. */
export function stepOfField(field: string): StartStep | undefined {
  return stepEntries.find(([, fields]) => fields.some((name) => name === field))?.[0];
}

export function isStartStep(value: number): value is StartStep {
  return startSteps.some((step) => step === value);
}

// --- Draft ----------------------------------------------------------------

export const START_DRAFT_KEY = 'cesco-start-draft';
const DRAFT_VERSION = 2;

/** Drafts older than this are dropped when read. */
export const START_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const draftText = (max: number) => z.string().max(max).catch('');

/**
 * Lenient on purpose: a draft holds half-typed answers, so it only checks
 * types and sizes. Anything unreadable falls back to empty instead of
 * discarding the whole draft.
 */
const draftValuesSchema = z.object({
  projectType: z.enum(projectTypes).optional().catch(undefined),
  business: draftText(START_LIMITS.maxDescription),
  audience: draftText(START_LIMITS.maxAudience),
  currentSite: draftText(START_LIMITS.maxUrl),
  assets: z
    .array(z.enum(assetOptions))
    .max(assetOptions.length)
    .transform((values) => [...new Set(values)])
    .catch([]),
  notes: draftText(START_LIMITS.maxDescription),
  goal: draftText(START_LIMITS.maxDescription),
  name: draftText(START_LIMITS.maxName),
  email: draftText(START_LIMITS.maxEmail),
});

export type StartDraftValues = z.output<typeof draftValuesSchema>;

const draftSchema = z.object({
  version: z.literal(DRAFT_VERSION),
  /** `Date.now()` of the last save. */
  savedAt: z.number().int().nonnegative(),
  step: z.number().int().min(1).max(START_TOTAL_STEPS),
  values: draftValuesSchema,
});

export interface StartDraft {
  step: StartStep;
  values: StartDraftValues;
}

/** Keeps only what a draft stores: never the token, the locale or the honeypot. */
export function toDraftValues(values: Partial<StartFormValues>): StartDraftValues {
  return draftValuesSchema.parse({
    projectType: values.projectType,
    business: values.business ?? '',
    audience: values.audience ?? '',
    currentSite: values.currentSite ?? '',
    assets: values.assets ?? [],
    notes: values.notes ?? '',
    goal: values.goal ?? '',
    name: values.name ?? '',
    email: values.email ?? '',
  });
}

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function readStartDraft(now = Date.now()): StartDraft | null {
  try {
    const raw = storage()?.getItem(START_DRAFT_KEY);
    if (!raw) return null;
    const parsed = draftSchema.safeParse(JSON.parse(raw));
    if (!parsed.success || !isStartStep(parsed.data.step)) return null;
    if (now - parsed.data.savedAt > START_DRAFT_MAX_AGE_MS) {
      clearStartDraft();
      return null;
    }
    return { step: parsed.data.step, values: parsed.data.values };
  } catch {
    return null;
  }
}

export function writeStartDraft(
  step: StartStep,
  values: Partial<StartFormValues>,
  now = Date.now()
): boolean {
  try {
    const target = storage();
    if (!target) return false;
    const draft = { version: DRAFT_VERSION, savedAt: now, step, values: toDraftValues(values) };
    target.setItem(START_DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearStartDraft(): void {
  try {
    storage()?.removeItem(START_DRAFT_KEY);
  } catch {
    // Storage may be disabled; there is nothing to clear then.
  }
}
