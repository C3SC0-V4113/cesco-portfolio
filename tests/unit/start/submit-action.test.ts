import { beforeEach, describe, expect, it, vi } from 'vitest';

import { validSubmission } from './fixtures';

/**
 * The action module imports Astro and Cloudflare virtual modules that only
 * exist inside Astro's build, so they are replaced with doubles here; the
 * D1 binding is a recording fake and `fetch` stands in for Resend.
 */
const runtime = vi.hoisted(() => ({
  env: {} as { DB?: unknown; START_RATE_LIMITER?: unknown },
  secrets: {
    RESEND_API_KEY: 're_test' as string | undefined,
    EMAIL_FROM: 'Site <hola@example.com>' as string | undefined,
    INQUIRY_TO: 'owner@example.com' as string | undefined,
    TURNSTILE_SECRET: '1x0000000000000000000000000000000AA' as string | undefined,
  },
}));

vi.mock('cloudflare:workers', () => ({ env: runtime.env }));

vi.mock('astro:env/server', () => ({
  get RESEND_API_KEY() {
    return runtime.secrets.RESEND_API_KEY;
  },
  get EMAIL_FROM() {
    return runtime.secrets.EMAIL_FROM;
  },
  get INQUIRY_TO() {
    return runtime.secrets.INQUIRY_TO;
  },
  get TURNSTILE_SECRET() {
    return runtime.secrets.TURNSTILE_SECRET;
  },
  TURNSTILE_ALLOW_TEST_SECRET: false,
}));

const { createFakeD1 } = await import('./doubles');
const { submit } = await import('@/actions/start/submit');
const { server } = await import('@/actions');
const { startActionInputSchema } = await import('@/features/start/shared/start-schema');

interface ActionDefinition {
  accept: string;
  handler: (input: unknown, context: { request: Request }) => Promise<{ id: string }>;
}

const action = submit as unknown as ActionDefinition;

function context() {
  return {
    request: new Request('https://cescovalle.com/_actions/start.submit', {
      method: 'POST',
      headers: { 'CF-Connecting-IP': '203.0.113.7' },
    }),
  };
}

/** Validates the input with the action's schema first, as Astro does. */
function run(input: unknown) {
  return action.handler(startActionInputSchema.parse(input), context());
}

let d1: ReturnType<typeof createFakeD1>;
const resend = vi.fn<typeof fetch>();

beforeEach(() => {
  d1 = createFakeD1();
  runtime.env.DB = d1.d1;
  delete runtime.env.START_RATE_LIMITER;
  runtime.secrets.TURNSTILE_SECRET = '1x0000000000000000000000000000000AA';
  resend.mockReset().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', resend);
});

describe('actions.start.submit', () => {
  it('is composed under the start namespace and accepts JSON', () => {
    expect(server.start.submit).toBe(submit);
    expect(action.accept).toBe('json');
  });

  it('stores the inquiry, emails owner and visitor, and records both as sent', async () => {
    const result = await run(validSubmission);

    expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(d1.statements.map((statement) => statement.sql.split(' ')[0])).toEqual([
      'insert',
      'select',
      'update',
    ]);
    expect(d1.statements[2]!.params).toEqual(['sent', 'sent', result.id]);
    expect(resend).toHaveBeenCalledTimes(2);
  });

  it('pretends success for a filled honeypot and stores nothing', async () => {
    const result = await run({ ...validSubmission, referenceCode: 'ACME Corp' });

    expect(result.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(d1.statements).toHaveLength(0);
    expect(resend).not.toHaveBeenCalled();
  });

  it('throws TOO_MANY_REQUESTS when the rate limiter refuses the IP, before anything else', async () => {
    const limit = vi.fn().mockResolvedValue({ success: false });
    runtime.env.START_RATE_LIMITER = { limit };

    await expect(run(validSubmission)).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' });
    expect(limit).toHaveBeenCalledWith({ key: 'start:203.0.113.7' });
    expect(d1.statements).toHaveLength(0);
    expect(resend).not.toHaveBeenCalled();
  });

  it('goes through when the rate limiter allows the IP', async () => {
    runtime.env.START_RATE_LIMITER = { limit: vi.fn().mockResolvedValue({ success: true }) };

    await expect(run(validSubmission)).resolves.toHaveProperty('id');
  });

  it('throws FORBIDDEN when Turnstile fails', async () => {
    runtime.secrets.TURNSTILE_SECRET = '2x0000000000000000000000000000000AA';

    await expect(run(validSubmission)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(d1.statements).toHaveLength(0);
  });

  it('throws INTERNAL_SERVER_ERROR when D1 fails, without sending email', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    d1 = createFakeD1(/insert/);
    runtime.env.DB = d1.d1;

    await expect(run(validSubmission)).rejects.toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'The inquiry could not be saved. Please try again.',
    });
    expect(resend).not.toHaveBeenCalled();
  });

  it('succeeds with the row marked failed when Resend is down', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    resend.mockRejectedValue(new TypeError('fetch failed'));

    const result = await run(validSubmission);

    expect(d1.statements[0]!.sql).toMatch(/^insert/);
    expect(d1.statements.at(-1)!.params).toEqual(['failed', 'failed', result.id]);
  });
});
