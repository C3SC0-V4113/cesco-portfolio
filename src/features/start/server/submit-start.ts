import { rateLimitKey, type CheckRateLimit } from './rate-limit';
import {
  START_HONEYPOT_FIELD,
  type StartActionInput,
  type StartSubmission,
} from '../shared/start-schema';

import type { VerifyTurnstile } from './turnstile';

export type StartSubmitErrorCode = 'FORBIDDEN' | 'TOO_MANY_REQUESTS' | 'INTERNAL_SERVER_ERROR';

/** Thrown by `handleStartSubmit`; the action turns it into an `ActionError`. */
export class StartSubmitError extends Error {
  readonly code: StartSubmitErrorCode;

  constructor(code: StartSubmitErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'StartSubmitError';
    this.code = code;
  }
}

export interface StartSubmitDeps {
  checkRateLimit: CheckRateLimit;
  verifyTurnstile: VerifyTurnstile;
  submitInquiry: (submission: StartSubmission) => Promise<{ id: string }>;
  uuid: () => string;
}

export interface StartSubmitRequest {
  /** `CF-Connecting-IP`, for siteverify. */
  remoteIp: string | null;
}

export function isHoneypotFilled(
  input: Pick<StartActionInput, typeof START_HONEYPOT_FIELD>
): boolean {
  return (input[START_HONEYPOT_FIELD] ?? '').trim().length > 0;
}

/**
 * The `start.submit` flow, free of Astro and Cloudflare imports so it can be
 * tested with doubles:
 * - more than the limiter allows from one IP is `TOO_MANY_REQUESTS`;
 * - a filled honeypot gets a fake success and nothing is stored or sent;
 * - a failed Turnstile check is `FORBIDDEN`;
 * - a failure to store the inquiry is `INTERNAL_SERVER_ERROR`;
 * - email failures are recorded on the row and do not fail the request.
 */
export async function handleStartSubmit(
  input: StartActionInput,
  request: StartSubmitRequest,
  deps: StartSubmitDeps
): Promise<{ id: string }> {
  if (!(await deps.checkRateLimit(rateLimitKey(request.remoteIp)))) {
    throw new StartSubmitError(
      'TOO_MANY_REQUESTS',
      'Too many submissions in a short time. Please wait a minute and try again.'
    );
  }

  if (isHoneypotFilled(input)) {
    return { id: deps.uuid() };
  }

  const verified = await deps.verifyTurnstile({
    token: input.turnstileToken,
    remoteIp: request.remoteIp,
  });
  if (!verified) {
    throw new StartSubmitError('FORBIDDEN', 'The verification did not pass. Please try again.');
  }

  const submission: StartSubmission = { ...input, [START_HONEYPOT_FIELD]: '' };

  try {
    return await deps.submitInquiry(submission);
  } catch (error) {
    console.error('Could not store the Start inquiry.', error);
    throw new StartSubmitError(
      'INTERNAL_SERVER_ERROR',
      'The inquiry could not be saved. Please try again.',
      { cause: error }
    );
  }
}
