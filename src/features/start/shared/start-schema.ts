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

function message(key: StartErrorKey) {
  return { error: key };
}

/** Optional free text: the wizard sends `''` for an untouched field. */
function optionalText(max: number, key: StartErrorKey) {
  return z.string(message(key)).trim().max(max, message(key)).optional();
}

/** Optional absolute http(s) URL, or an empty string when the visitor has no site. */
const currentSiteSchema = z
  .string(message('currentSiteInvalid'))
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
  business: z
    .string(message('businessTooShort'))
    .trim()
    .min(START_LIMITS.minDescription, message('businessTooShort'))
    .max(START_LIMITS.maxDescription, message('businessTooLong')),
  audience: optionalText(START_LIMITS.maxAudience, 'audienceTooLong'),
  currentSite: currentSiteSchema,
});

export const startStep3Schema = z.object({
  assets: z
    .array(z.enum(assetOptions, message('assetsInvalid')), message('assetsInvalid'))
    .max(assetOptions.length, message('assetsInvalid'))
    .refine((values) => new Set(values).size === values.length, message('assetsInvalid')),
  notes: optionalText(START_LIMITS.maxDescription, 'notesTooLong'),
});

export const startStep4Schema = z.object({
  goal: z
    .string(message('goalTooShort'))
    .trim()
    .min(START_LIMITS.minDescription, message('goalTooShort'))
    .max(START_LIMITS.maxDescription, message('goalTooLong')),
});

export const startStep5Schema = z.object({
  name: z
    .string(message('nameRequired'))
    .trim()
    .min(1, message('nameRequired'))
    .max(START_LIMITS.maxName, message('nameTooLong')),
  email: z
    .string(message('emailInvalid'))
    .trim()
    .max(START_LIMITS.maxEmail, message('emailInvalid'))
    .pipe(z.email(message('emailInvalid'))),
});

/** Fields that travel with the submission but are not wizard steps. */
const submissionMetaSchema = z.object({
  locale: z.enum(locales),
  turnstileToken: z
    .string(message('verificationRequired'))
    .min(1, message('verificationRequired'))
    .max(START_LIMITS.maxToken, message('verificationRequired')),
});

/**
 * The full submission the wizard validates before sending. `company` is the
 * honeypot: hidden from people, so a filled value means a bot.
 */
export const startSubmissionSchema = startStep1Schema
  .extend(startStep2Schema.shape)
  .extend(startStep3Schema.shape)
  .extend(startStep4Schema.shape)
  .extend(startStep5Schema.shape)
  .extend(submissionMetaSchema.shape)
  .extend({
    company: z.string().max(0, message('spamDetected')).optional(),
  });

/**
 * What the `start.submit` action accepts. Identical to `startSubmissionSchema`
 * except that a filled honeypot passes validation: the action then answers with
 * a fake success instead of an error that would tell the bot what tripped it.
 */
export const startActionInputSchema = startSubmissionSchema.extend({
  company: z.string().max(500).optional(),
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
