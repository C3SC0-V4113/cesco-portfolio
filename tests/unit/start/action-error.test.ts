import { ActionError } from 'astro:actions';
import { describe, expect, it } from 'vitest';

import { toActionError } from '@/actions/action-error';
import { StartSubmitError } from '@/features/start/server/submit-start';

describe('toActionError', () => {
  it('returns an ActionError unchanged', () => {
    const error = new ActionError({ code: 'NOT_FOUND', message: 'Missing' });

    expect(toActionError(error)).toBe(error);
  });

  it('keeps the code and message of a StartSubmitError', () => {
    const error = toActionError(new StartSubmitError('FORBIDDEN', 'Verification failed.'));

    expect(error).toBeInstanceOf(ActionError);
    expect(error).toMatchObject({ code: 'FORBIDDEN', message: 'Verification failed.' });
  });

  it('hides anything else behind a generic INTERNAL_SERVER_ERROR', () => {
    const error = toActionError(new Error('D1_ERROR: secret details'));

    expect(error).toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'The request could not be processed.',
    });
  });

  it('ignores unknown codes', () => {
    expect(toActionError({ code: 'TEAPOT', message: 'x' })).toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
    });
  });
});
