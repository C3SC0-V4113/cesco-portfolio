import { ActionError } from 'astro:actions';

import { StartSubmitError } from '@/features/start/server/submit-start';

const FALLBACK_MESSAGE = 'The request could not be processed.';

/**
 * Turns anything an action handler throws into an `ActionError`. Only errors
 * the app raises on purpose (`ActionError`, `StartSubmitError`) keep their code
 * and message; anything else, including third-party errors that happen to
 * carry a `code`, becomes a generic INTERNAL_SERVER_ERROR so internals never
 * reach the client.
 */
export function toActionError(error: unknown): ActionError {
  if (error instanceof ActionError) return error;

  if (error instanceof StartSubmitError) {
    return new ActionError({ code: error.code, message: error.message || FALLBACK_MESSAGE });
  }

  return new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: FALLBACK_MESSAGE });
}
