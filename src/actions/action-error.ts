import { ActionError } from 'astro:actions';

type SupportedCode = 'BAD_REQUEST' | 'FORBIDDEN' | 'NOT_FOUND' | 'INTERNAL_SERVER_ERROR';

const SUPPORTED_CODES: readonly SupportedCode[] = [
  'BAD_REQUEST',
  'FORBIDDEN',
  'NOT_FOUND',
  'INTERNAL_SERVER_ERROR',
];

const FALLBACK_MESSAGE = 'The request could not be processed.';

function isSupportedCode(value: unknown): value is SupportedCode {
  return SUPPORTED_CODES.some((code) => code === value);
}

/**
 * Turns anything an action handler throws into an `ActionError`. Errors that
 * carry a supported `code` (such as `StartSubmitError`) keep their code and
 * message; anything else becomes a generic INTERNAL_SERVER_ERROR so internals
 * never reach the client.
 */
export function toActionError(error: unknown): ActionError {
  if (error instanceof ActionError) return error;

  if (error && typeof error === 'object' && 'code' in error && isSupportedCode(error.code)) {
    const message =
      'message' in error && typeof error.message === 'string' && error.message.length > 0
        ? error.message
        : FALLBACK_MESSAGE;
    return new ActionError({ code: error.code, message });
  }

  return new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: FALLBACK_MESSAGE });
}
