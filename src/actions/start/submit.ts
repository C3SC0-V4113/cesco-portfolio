import { defineAction } from 'astro:actions';
import {
  EMAIL_FROM,
  INQUIRY_TO,
  RESEND_API_KEY,
  TURNSTILE_ALLOW_TEST_SECRET,
  TURNSTILE_SECRET,
} from 'astro:env/server';
import { env } from 'cloudflare:workers';

import { getDb } from '@/db';
import { createInquiryStore } from '@/features/start/server/inquiry-store';
import { createRateLimiter, type RateLimiterBinding } from '@/features/start/server/rate-limit';
import { submitInquiry } from '@/features/start/server/start-service';
import { handleStartSubmit, type StartSubmitDeps } from '@/features/start/server/submit-start';
import { createTurnstileVerifier } from '@/features/start/server/turnstile';
import { startActionInputSchema } from '@/features/start/shared/start-schema';
import { createEmailSender } from '@/lib/email';

import { toActionError } from '../action-error';

/** Wires the Start flow to D1, Resend and Turnstile for one request. */
function createStartSubmitDeps(): StartSubmitDeps {
  const uuid = () => crypto.randomUUID();
  const store = createInquiryStore(getDb(env.DB));
  const sendEmail = createEmailSender({ apiKey: RESEND_API_KEY, from: EMAIL_FROM });

  // Optional at runtime: absent in tests and wherever the binding is not provided.
  const rateLimiter: RateLimiterBinding | undefined = env.START_RATE_LIMITER;

  return {
    uuid,
    checkRateLimit: createRateLimiter(rateLimiter),
    verifyTurnstile: createTurnstileVerifier({
      secret: TURNSTILE_SECRET,
      isDev: import.meta.env.DEV,
      allowTestSecret: TURNSTILE_ALLOW_TEST_SECRET,
    }),
    submitInquiry: (submission) =>
      submitInquiry(
        { store, sendEmail, inquiryTo: INQUIRY_TO, now: () => new Date(), uuid },
        submission
      ),
  };
}

/**
 * `actions.start.submit`: the Start wizard's only server call. Actions always
 * render on demand, so the pages around it stay prerendered.
 */
export const submit = defineAction({
  accept: 'json',
  input: startActionInputSchema,
  handler: async (input, context) => {
    try {
      return await handleStartSubmit(
        input,
        { remoteIp: context.request.headers.get('CF-Connecting-IP') },
        createStartSubmitDeps()
      );
    } catch (error) {
      throw toActionError(error);
    }
  },
});
