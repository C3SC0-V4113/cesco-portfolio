import { describe, expect, it } from 'vitest';

import {
  isStartErrorKey,
  startActionInputSchema,
  startStep1Schema,
  startStep2Schema,
  startStep3Schema,
  startStep4Schema,
  startStep5Schema,
  startStepFields,
  startStepSchemas,
  startSubmissionSchema,
  type StartSubmissionInput,
  START_HONEYPOT_FIELD,
} from '@/features/start/shared/start-schema';
import { en, es } from '@/i18n/messages';

import { validSubmission } from './fixtures';

/** The first error message (an i18n key) zod reports for `path`. */
function errorAt(
  result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } },
  path: string
) {
  return result.error?.issues.find((issue) => issue.path.join('.') === path)?.message;
}

describe('step 1', () => {
  it('accepts every project type', () => {
    for (const projectType of ['new', 'improve', 'organize', 'unsure']) {
      expect(startStep1Schema.safeParse({ projectType }).success).toBe(true);
    }
  });

  it('asks for an option when none is chosen or the value is unknown', () => {
    expect(errorAt(startStep1Schema.safeParse({}), 'projectType')).toBe('projectTypeRequired');
    expect(errorAt(startStep1Schema.safeParse({ projectType: 'other' }), 'projectType')).toBe(
      'projectTypeRequired'
    );
  });
});

describe('step 2', () => {
  const valid = { business: 'A small bakery in San Salvador.', audience: '', currentSite: '' };

  it('accepts the business alone, with empty optional fields', () => {
    expect(startStep2Schema.safeParse(valid).success).toBe(true);
    expect(startStep2Schema.safeParse({ business: valid.business }).success).toBe(true);
  });

  it('requires at least 10 characters after trimming the business', () => {
    expect(errorAt(startStep2Schema.safeParse({ business: '   short   ' }), 'business')).toBe(
      'businessTooShort'
    );
    expect(errorAt(startStep2Schema.safeParse({}), 'business')).toBe('businessTooShort');
  });

  it('caps the business at 2000 and the audience at 500 characters', () => {
    expect(errorAt(startStep2Schema.safeParse({ business: 'a'.repeat(2001) }), 'business')).toBe(
      'businessTooLong'
    );
    expect(
      errorAt(startStep2Schema.safeParse({ ...valid, audience: 'a'.repeat(501) }), 'audience')
    ).toBe('audienceTooLong');
  });

  it('accepts an http(s) current site and rejects anything else', () => {
    expect(
      startStep2Schema.safeParse({ ...valid, currentSite: ' https://example.com/path ' }).success
    ).toBe(true);
    for (const currentSite of [
      'example.com',
      'javascript:alert(1)',
      'ftp://example.com',
      'https://',
    ]) {
      expect(errorAt(startStep2Schema.safeParse({ ...valid, currentSite }), 'currentSite')).toBe(
        'currentSiteInvalid'
      );
    }
  });
});

describe('step 3', () => {
  it('accepts no assets, or any set of known ones', () => {
    expect(startStep3Schema.safeParse({ assets: [] }).success).toBe(true);
    expect(
      startStep3Schema.safeParse({ assets: ['brand', 'copy', 'media'], notes: 'Hosting is mine.' })
        .success
    ).toBe(true);
  });

  it('rejects unknown or repeated assets', () => {
    expect(errorAt(startStep3Schema.safeParse({ assets: ['logo'] }), 'assets.0')).toBe(
      'assetsInvalid'
    );
    expect(errorAt(startStep3Schema.safeParse({ assets: ['copy', 'copy'] }), 'assets')).toBe(
      'assetsInvalid'
    );
  });

  it('caps the notes at 2000 characters', () => {
    expect(
      errorAt(startStep3Schema.safeParse({ assets: [], notes: 'a'.repeat(2001) }), 'notes')
    ).toBe('notesTooLong');
  });
});

describe('step 4', () => {
  it('requires a goal between 10 and 2000 characters', () => {
    expect(startStep4Schema.safeParse({ goal: 'Get more requests every week.' }).success).toBe(
      true
    );
    expect(errorAt(startStep4Schema.safeParse({ goal: 'More' }), 'goal')).toBe('goalTooShort');
    expect(errorAt(startStep4Schema.safeParse({ goal: 'a'.repeat(2001) }), 'goal')).toBe(
      'goalTooLong'
    );
  });
});

describe('step 5', () => {
  it('accepts a name and a valid email', () => {
    expect(startStep5Schema.safeParse({ name: 'Ana', email: 'ana@example.com' }).success).toBe(
      true
    );
  });

  it('asks for a name of at most 120 characters', () => {
    expect(
      errorAt(startStep5Schema.safeParse({ name: '  ', email: 'ana@example.com' }), 'name')
    ).toBe('nameRequired');
    expect(
      errorAt(
        startStep5Schema.safeParse({ name: 'a'.repeat(121), email: 'ana@example.com' }),
        'name'
      )
    ).toBe('nameTooLong');
  });

  it('rejects an invalid email', () => {
    for (const email of ['', 'ana', 'ana@', 'ana@example']) {
      expect(errorAt(startStep5Schema.safeParse({ name: 'Ana', email }), 'email')).toBe(
        'emailInvalid'
      );
    }
  });
});

describe('startSubmissionSchema', () => {
  it('accepts a complete submission and trims its text', () => {
    const result = startSubmissionSchema.parse({ ...validSubmission, name: '  Ana  ' });

    expect(result.name).toBe('Ana');
    expect(result.locale).toBe('es');
  });

  it('requires a locale and a Turnstile token', () => {
    const withoutLocale: Partial<StartSubmissionInput> = { ...validSubmission };
    delete withoutLocale.locale;

    expect(startSubmissionSchema.safeParse(withoutLocale).success).toBe(false);
    expect(
      errorAt(
        startSubmissionSchema.safeParse({ ...validSubmission, turnstileToken: '' }),
        'turnstileToken'
      )
    ).toBe('verificationRequired');
  });

  it('rejects a filled honeypot', () => {
    const input: StartSubmissionInput = { ...validSubmission, referenceCode: 'ACME Corp' };

    expect(errorAt(startSubmissionSchema.safeParse(input), 'referenceCode')).toBe('spamDetected');
    expect(startSubmissionSchema.safeParse({ ...validSubmission, referenceCode: '' }).success).toBe(
      true
    );
  });

  it('lets the action accept a filled honeypot so it can answer with a fake success', () => {
    const result = startActionInputSchema.safeParse({
      ...validSubmission,
      referenceCode: 'ACME Corp',
    });

    expect(result.success).toBe(true);
  });

  it('reports every error as a key the dictionaries translate', () => {
    const result = startSubmissionSchema.safeParse({
      projectType: 'x',
      business: '',
      audience: 'a'.repeat(501),
      currentSite: 'nope',
      assets: ['x'],
      notes: 'a'.repeat(2001),
      goal: '',
      name: '',
      email: 'x',
      locale: 'es',
      turnstileToken: '',
      referenceCode: 'bot',
    });

    const messages = result.error?.issues.map((issue) => issue.message) ?? [];

    expect(messages.length).toBeGreaterThan(0);
    for (const key of messages) {
      expect(isStartErrorKey(key)).toBe(true);
      expect(es.start.errors).toHaveProperty(key);
      expect(en.start.errors).toHaveProperty(key);
    }
  });
});

describe('control characters', () => {
  it('rejects any control character in single-line fields', () => {
    for (const name of ['Ana\r\nBcc: x@example.com', 'Ana\u0000', 'Ana\tLópez', 'Ana\u007f']) {
      expect(errorAt(startStep5Schema.safeParse({ name, email: 'ana@example.com' }), 'name')).toBe(
        'invalidCharacters'
      );
    }
    expect(
      errorAt(
        startStep2Schema.safeParse({ business: 'A small bakery.', audience: 'Locals\nBcc: x' }),
        'audience'
      )
    ).toBe('invalidCharacters');
  });

  it('allows tabs and line breaks in multi-line fields, but no other control character', () => {
    expect(startStep4Schema.safeParse({ goal: 'More orders.\r\n\tAnd fewer calls.' }).success).toBe(
      true
    );
    expect(errorAt(startStep4Schema.safeParse({ goal: 'More orders\u0007 please' }), 'goal')).toBe(
      'invalidCharacters'
    );
  });

  it('trims surrounding line breaks before checking single-line fields', () => {
    expect(startStep5Schema.parse({ name: '\nAna\n', email: 'ana@example.com' }).name).toBe('Ana');
  });
});

describe('pre-trim limits', () => {
  it('accepts padding up to twice the limit and trims it away', () => {
    const goal = `${' '.repeat(1500)}Get more requests.${' '.repeat(1500)}`;

    expect(startStep4Schema.parse({ goal }).goal).toBe('Get more requests.');
  });

  it('rejects raw input over twice the limit before trimming', () => {
    const goal = `Get more requests.${' '.repeat(4000)}`;

    expect(errorAt(startStep4Schema.safeParse({ goal }), 'goal')).toBe('goalTooLong');
    expect(
      errorAt(
        startStep5Schema.safeParse({ name: ` ${' '.repeat(240)}Ana`, email: 'ana@example.com' }),
        'name'
      )
    ).toBe('nameTooLong');
  });
});

describe('START_HONEYPOT_FIELD', () => {
  it('is a name browsers do not autofill, and is part of both schemas', () => {
    expect(START_HONEYPOT_FIELD).toBe('referenceCode');
    expect(startSubmissionSchema.shape).toHaveProperty(START_HONEYPOT_FIELD);
    expect(startActionInputSchema.shape).toHaveProperty(START_HONEYPOT_FIELD);
    expect(startSubmissionSchema.shape).not.toHaveProperty('company');
  });
});

describe('startStepFields', () => {
  it('lists exactly the fields of each step schema', () => {
    for (const [step, fields] of Object.entries(startStepFields)) {
      const schema = startStepSchemas[Number(step) as keyof typeof startStepSchemas];

      expect(Object.keys(schema.shape).sort()).toEqual([...fields].sort());
    }
  });
});
