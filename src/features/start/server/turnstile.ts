const SITEVERIFY_ENDPOINT = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const DEFAULT_TIMEOUT_MS = 5000;

/**
 * Cloudflare's documented Turnstile test secrets
 * (https://developers.cloudflare.com/turnstile/troubleshooting/testing/).
 * They are answered locally, without calling siteverify, so development and
 * tests work offline with the matching test site keys and the dummy token
 * the widget hands out.
 */
export const TURNSTILE_TEST_SECRETS = {
  alwaysPasses: '1x0000000000000000000000000000000AA',
  alwaysFails: '2x0000000000000000000000000000000AA',
  tokenAlreadySpent: '3x0000000000000000000000000000000AA',
} as const;

/** The token the widget returns when it runs with a test site key. */
export const TURNSTILE_DUMMY_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

export interface TurnstileConfig {
  secret: string | undefined;
  /** `import.meta.env.DEV`: without a secret, development accepts the dummy token. */
  isDev: boolean;
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export interface TurnstileCheck {
  token: string;
  /** `CF-Connecting-IP`, forwarded to siteverify when present. */
  remoteIp?: string | null;
}

export type VerifyTurnstile = (check: TurnstileCheck) => Promise<boolean>;

const testSecrets: readonly string[] = Object.values(TURNSTILE_TEST_SECRETS);

/**
 * Verifies a Turnstile token with siteverify. It never throws: a timeout, a
 * network error or an unexpected answer all count as a failed check, so the
 * form fails closed.
 */
export async function verifyTurnstile(
  config: TurnstileConfig,
  { token, remoteIp }: TurnstileCheck
): Promise<boolean> {
  if (token.length === 0) return false;

  if (!config.secret) {
    if (config.isDev) return token === TURNSTILE_DUMMY_TOKEN;
    console.error('Turnstile check failed: TURNSTILE_SECRET is not configured.');
    return false;
  }

  if (testSecrets.includes(config.secret)) {
    if (!config.isDev) console.warn('Turnstile is running with a test secret.');
    return config.secret === TURNSTILE_TEST_SECRETS.alwaysPasses;
  }

  const body = new URLSearchParams({ secret: config.secret, response: token });
  if (remoteIp) body.set('remoteip', remoteIp);

  const request = config.fetch ?? fetch;

  try {
    const response = await request(SITEVERIFY_ENDPOINT, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`Turnstile siteverify answered with status ${response.status}.`);
      return false;
    }
    const result: unknown = await response.json();
    return isSuccess(result);
  } catch (error) {
    console.error('Turnstile siteverify failed.', error);
    return false;
  }
}

function isSuccess(result: unknown): boolean {
  return (
    typeof result === 'object' && result !== null && 'success' in result && result.success === true
  );
}

export function createTurnstileVerifier(config: TurnstileConfig): VerifyTurnstile {
  return (check) => verifyTurnstile(config, check);
}
