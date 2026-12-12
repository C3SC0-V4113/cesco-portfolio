/** Resolves `true` when the request may go on. */
export type CheckRateLimit = (key: string) => Promise<boolean>;

/** The part of the Workers Rate Limiting binding this module uses. */
export interface RateLimiterBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/**
 * Wraps the `START_RATE_LIMITER` binding. Without a binding (unit tests, or a
 * runtime that does not provide one) every request is allowed. If the binding
 * itself errors the request is allowed too and the error is logged: Turnstile
 * and the per-address email throttle still stand behind it, and a real
 * inquiry should not be lost to a limiter outage.
 */
export function createRateLimiter(binding: RateLimiterBinding | undefined): CheckRateLimit {
  if (!binding) return async () => true;

  return async (key) => {
    try {
      const { success } = await binding.limit({ key });
      return success;
    } catch (error) {
      console.error('Rate limiter failed; letting the request through.', error);
      return true;
    }
  };
}

/** The limiter key for a request: the visitor's IP, or one shared bucket without it. */
export function rateLimitKey(remoteIp: string | null): string {
  return `start:${remoteIp ?? 'unknown'}`;
}
