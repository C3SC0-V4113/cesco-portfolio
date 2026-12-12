import { z } from 'zod';

import { locales, type Messages } from '@/i18n/messages';

/**
 * The Start form, shared by the wizard (React Hook Form + zodResolver) and the
 * `start.submit` action. Error messages are keys of `messages.start.errors`, not
 * copy: the wizard resolves them in the visitor's locale.
 */
export type StartErrorKey = keyof Messages['start']['errors'];

const startErrorKeys = [
  'projectTypeRequired',
  'businessTooShort',
  'businessTooLong',
  'audienceTooLong',
  'currentSiteInvalid',
  'assetsInvalid',
  'notesTooLong',
  'goalTooShort',
  'goalTooLong',
  'nameRequired',
  'nameTooLong',
  'emailInvalid',
  'verificationRequired',
  'spamDetected',
  'invalidCharacters',
] as const satisfies readonly StartErrorKey[];

export function isStartErrorKey(value: unknown): value is StartErrorKey {
  return startErrorKeys.some((key) => key === value);
}

/** Step 1 radio cards, in display order. */
export const projectTypes = ['new', 'improve', 'organize', 'unsure'] as const;
export type ProjectType = (typeof projectTypes)[number];

/** Step 3 checkbox cards, in display order. */
export const assetOptions = [
  'brand',
  'copy',
  'media',
  'domain',
  'integrations',
  'nothing',
] as const;
export type AssetOption = (typeof assetOptions)[number];

export const START_LIMITS = {
  minDescription: 10,
  maxDescription: 2000,
  maxAudience: 500,
  maxName: 120,
  maxEmail: 254,
  maxUrl: 2048,
  maxToken: 2048,
} as const;

/**
 * Raw input is capped at twice each limit before trimming, so a payload padded
 * with megabytes of whitespace is rejected before any further work.
 */
const PRE_TRIM_FACTOR = 2;

/**
 * The hidden honeypot field. Its name is one browsers do not autofill (a field
 * called `company` gets filled by autofill and would drop real inquiries).
 * The wizard renders an input with exactly this name.
 */
export const START_HONEYPOT_FIELD = 'referenceCode';

/** No control characters at all: single-line values end up in email headers. */
const SINGLE_LINE = /^\P{Cc}*$/u;
/** Multi-line text may keep tabs and line breaks, but no other control characters. */
const MULTI_LINE = /^(?:\P{Cc}|[\t\n\r])*$/u;

function message(key: StartErrorKey) {
  return { error: key };
}

interface TextRules {
  max: number;
  tooLong: StartErrorKey;
  min?: { length: number; key: StartErrorKey };
  multiline?: boolean;
}

/** Trimmed text with a pre-trim cap, a control-character check and length limits. */
function boundedText({ max, tooLong, min, multiline = false }: TextRules) {
  const schema = z
    .string(message(min?.key ?? tooLong))
    .max(max * PRE_TRIM_FACTOR, message(tooLong))
    .trim()
    .regex(multiline ? MULTI_LINE : SINGLE_LINE, message('invalidCharacters'));
  return (min ? schema.min(min.length, message(min.key)) : schema).max(max, message(tooLong));
}

/** Optional absolute http(s) URL, or an empty string when the visitor has no site. */
const currentSiteSchema = z
  .string(message('currentSiteInvalid'))
  .max(START_LIMITS.maxUrl * PRE_TRIM_FACTOR, message('currentSiteInvalid'))
  .trim()
  .pipe(
    z.union(
      [
        z.literal(''),
        z
          .url({
            protocol: /^https?$/,
            hostname: z.regexes.domain,
            ...message('currentSiteInvalid'),
          })
          .max(START_LIMITS.maxUrl, message('currentSiteInvalid')),
      ],
      message('currentSiteInvalid')
    )
  )
  .optional();

export const startStep1Schema = z.object({
  projectType: z.enum(projectTypes, message('projectTypeRequired')),
});

export const startStep2Schema = z.object({
  business: boundedText({
    max: START_LIMITS.maxDescription,
    tooLong: 'businessTooLong',
    min: { length: START_LIMITS.minDescription, key: 'businessTooShort' },
    multiline: true,
  }),
  // Optional fields arrive as `''` when untouched.
  audience: boundedText({ max: START_LIMITS.maxAudience, tooLong: 'audienceTooLong' }).optional(),
  currentSite: currentSiteSchema,
});

export const startStep3Schema = z.object({
  assets: z
    .array(z.enum(assetOptions, message('assetsInvalid')), message('assetsInvalid'))
    .max(assetOptions.length, message('assetsInvalid'))
    .refine((values) => new Set(values).size === values.length, message('assetsInvalid')),
  notes: boundedText({
    max: START_LIMITS.maxDescription,
    tooLong: 'notesTooLong',
    multiline: true,
  }).optional(),
});

export const startStep4Schema = z.object({
  goal: boundedText({
    max: START_LIMITS.maxDescription,
    tooLong: 'goalTooLong',
    min: { length: START_LIMITS.minDescription, key: 'goalTooShort' },
    multiline: true,
  }),
});

export const startStep5Schema = z.object({
  name: boundedText({
    max: START_LIMITS.maxName,
    tooLong: 'nameTooLong',
    min: { length: 1, key: 'nameRequired' },
  }),
  email: boundedText({ max: START_LIMITS.maxEmail, tooLong: 'emailInvalid' }).pipe(
    z.email(message('emailInvalid'))
  ),
});

/** Fields that travel with the submission but are not wizard steps. */
const submissionMetaSchema = z.object({
  locale: z.enum(locales),
  turnstileToken: z
    .string(message('verificationRequired'))
    .regex(SINGLE_LINE, message('verificationRequired'))
    .min(1, message('verificationRequired'))
    .max(START_LIMITS.maxToken, message('verificationRequired')),
});

/**
 * The full submission the wizard validates before sending. The
 * `START_HONEYPOT_FIELD` field is hidden from people, so a filled value means a bot.
 */
export const startSubmissionSchema = startStep1Schema
  .extend(startStep2Schema.shape)
  .extend(startStep3Schema.shape)
  .extend(startStep4Schema.shape)
  .extend(startStep5Schema.shape)
  .extend(submissionMetaSchema.shape)
  .extend({
    [START_HONEYPOT_FIELD]: z.string().max(0, message('spamDetected')).optional(),
  });

/**
 * What the `start.submit` action accepts. Identical to `startSubmissionSchema`
 * except that a filled honeypot passes validation: the action then answers with
 * a fake success instead of an error that would tell the bot what tripped it.
 */
export const startActionInputSchema = startSubmissionSchema.extend({
  [START_HONEYPOT_FIELD]: z.string().max(500).optional(),
});

export type StartSubmissionInput = z.input<typeof startSubmissionSchema>;
export type StartSubmission = z.output<typeof startSubmissionSchema>;
export type StartActionInput = z.output<typeof startActionInputSchema>;

export type StartStep = 1 | 2 | 3 | 4 | 5;

export const startSteps = [1, 2, 3, 4, 5] as const satisfies readonly StartStep[];

/**
 * The fields each step validates with React Hook Form's `trigger()` before the
 * wizard advances. The Turnstile token and the honeypot are checked on submit.
 */
export const startStepFields = {
  1: ['projectType'],
  2: ['business', 'audience', 'currentSite'],
  3: ['assets', 'notes'],
  4: ['goal'],
  5: ['name', 'email'],
} as const satisfies Record<StartStep, readonly (keyof StartSubmission)[]>;

export const startStepSchemas = {
  1: startStep1Schema,
  2: startStep2Schema,
  3: startStep3Schema,
  4: startStep4Schema,
  5: startStep5Schema,
} as const satisfies Record<StartStep, z.ZodObject>;
