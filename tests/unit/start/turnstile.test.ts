import { describe, expect, it, vi } from 'vitest';

import {
  createTurnstileVerifier,
  TURNSTILE_DUMMY_TOKEN,
  TURNSTILE_TEST_SECRETS,
  verifyTurnstile,
} from '@/features/start/server/turnstile';

const secret = '0x4AAAAAAA-real-secret';

function siteverify(body: unknown, status = 200) {
  return vi.fn<typeof fetch>().mockResolvedValue(Response.json(body, { status }));
}

describe('verifyTurnstile with a real secret', () => {
  it('posts the secret, token and visitor IP to siteverify', async () => {
    const fetchMock = siteverify({ success: true });

    await expect(
      verifyTurnstile(
        { secret, isDev: false, fetch: fetchMock },
        { token: 'token', remoteIp: '203.0.113.7' }
      )
    ).resolves.toBe(true);

    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('https://challenges.cloudflare.com/turnstile/v0/siteverify');
    expect(init?.method).toBe('POST');
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    const body = init?.body as URLSearchParams;
    expect(body.get('secret')).toBe(secret);
    expect(body.get('response')).toBe('token');
    expect(body.get('remoteip')).toBe('203.0.113.7');
  });

  it('omits the IP when there is none', async () => {
    const fetchMock = siteverify({ success: true });

    await verifyTurnstile(
      { secret, isDev: false, fetch: fetchMock },
      { token: 'token', remoteIp: null }
    );

    expect((fetchMock.mock.calls[0]![1]?.body as URLSearchParams).has('remoteip')).toBe(false);
  });

  it('fails when siteverify rejects the token', async () => {
    const fetchMock = siteverify({ success: false, 'error-codes': ['invalid-input-response'] });

    await expect(
      verifyTurnstile({ secret, isDev: false, fetch: fetchMock }, { token: 'token' })
    ).resolves.toBe(false);
  });

  it('fails closed on an HTTP error, a malformed answer or a timeout', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(
      verifyTurnstile({ secret, isDev: false, fetch: siteverify({}, 500) }, { token: 'token' })
    ).resolves.toBe(false);
    await expect(
      verifyTurnstile(
        { secret, isDev: false, fetch: siteverify({ success: 'yes' }) },
        { token: 'token' }
      )
    ).resolves.toBe(false);
    const timedOut = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));
    await expect(
      verifyTurnstile({ secret, isDev: false, fetch: timedOut }, { token: 'token' })
    ).resolves.toBe(false);
  });

  it('rejects an empty token without calling siteverify', async () => {
    const fetchMock = siteverify({ success: true });

    await expect(
      verifyTurnstile({ secret, isDev: false, fetch: fetchMock }, { token: '' })
    ).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('verifyTurnstile with Cloudflare test secrets', () => {
  it('answers locally without calling siteverify', async () => {
    const fetchMock = vi.fn<typeof fetch>();
    const check = { token: TURNSTILE_DUMMY_TOKEN };

    await expect(
      verifyTurnstile(
        { secret: TURNSTILE_TEST_SECRETS.alwaysPasses, isDev: true, fetch: fetchMock },
        check
      )
    ).resolves.toBe(true);
    await expect(
      verifyTurnstile(
        { secret: TURNSTILE_TEST_SECRETS.alwaysFails, isDev: true, fetch: fetchMock },
        check
      )
    ).resolves.toBe(false);
    await expect(
      verifyTurnstile(
        { secret: TURNSTILE_TEST_SECRETS.tokenAlreadySpent, isDev: true, fetch: fetchMock },
        check
      )
    ).resolves.toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('warns when a production build runs with a test secret', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await verifyTurnstile(
      { secret: TURNSTILE_TEST_SECRETS.alwaysPasses, isDev: false },
      { token: 'token' }
    );

    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('verifyTurnstile without a secret', () => {
  it('accepts only the dummy token in development', async () => {
    const verify = createTurnstileVerifier({ secret: undefined, isDev: true });

    await expect(verify({ token: TURNSTILE_DUMMY_TOKEN })).resolves.toBe(true);
    await expect(verify({ token: 'anything-else' })).resolves.toBe(false);
  });

  it('fails closed in production', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const verify = createTurnstileVerifier({ secret: '', isDev: false });

    await expect(verify({ token: TURNSTILE_DUMMY_TOKEN })).resolves.toBe(false);
  });
});
