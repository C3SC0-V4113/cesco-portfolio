import { describe, expect, it, vi } from 'vitest';

import {
  handleStartSubmit,
  StartSubmitError,
  type StartSubmitDeps,
} from '@/features/start/server/submit-start';

import { validSubmission } from './fixtures';

const id = '7f1c2a4e-0000-4000-8000-000000000001';
const decoyId = '7f1c2a4e-0000-4000-8000-00000000dead';

function setup({ verified = true, allowed = true } = {}) {
  const deps = {
    checkRateLimit: vi.fn<StartSubmitDeps['checkRateLimit']>().mockResolvedValue(allowed),
    verifyTurnstile: vi.fn<StartSubmitDeps['verifyTurnstile']>().mockResolvedValue(verified),
    submitInquiry: vi.fn<StartSubmitDeps['submitInquiry']>().mockResolvedValue({ id }),
    uuid: vi.fn(() => decoyId),
  } satisfies StartSubmitDeps;
  return deps;
}

describe('handleStartSubmit', () => {
  it('verifies the token with the visitor IP, then stores the inquiry', async () => {
    const deps = setup();

    await expect(
      handleStartSubmit(validSubmission, { remoteIp: '203.0.113.7' }, deps)
    ).resolves.toEqual({ id });

    expect(deps.verifyTurnstile).toHaveBeenCalledWith({
      token: validSubmission.turnstileToken,
      remoteIp: '203.0.113.7',
    });
    expect(deps.submitInquiry).toHaveBeenCalledWith(validSubmission);
  });

  it('pretends success for a filled honeypot without verifying or storing', async () => {
    const deps = setup();

    await expect(
      handleStartSubmit(
        { ...validSubmission, referenceCode: 'ACME Corp' },
        { remoteIp: null },
        deps
      )
    ).resolves.toEqual({ id: decoyId });

    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
    expect(deps.submitInquiry).not.toHaveBeenCalled();
  });

  it('is TOO_MANY_REQUESTS when the IP is over the limit, before any other check', async () => {
    const deps = setup({ allowed: false });

    await expect(
      handleStartSubmit(validSubmission, { remoteIp: '203.0.113.7' }, deps)
    ).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' });

    expect(deps.checkRateLimit).toHaveBeenCalledWith('start:203.0.113.7');
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
    expect(deps.submitInquiry).not.toHaveBeenCalled();
  });

  it('rate limits honeypot submissions too', async () => {
    const deps = setup({ allowed: false });

    await expect(
      handleStartSubmit({ ...validSubmission, referenceCode: 'x' }, { remoteIp: null }, deps)
    ).rejects.toMatchObject({ code: 'TOO_MANY_REQUESTS' });
    expect(deps.checkRateLimit).toHaveBeenCalledWith('start:unknown');
  });

  it('is FORBIDDEN when Turnstile fails, and stores nothing', async () => {
    const deps = setup({ verified: false });

    const result = handleStartSubmit(validSubmission, { remoteIp: null }, deps);

    await expect(result).rejects.toBeInstanceOf(StartSubmitError);
    await expect(result).rejects.toMatchObject({ code: 'FORBIDDEN' });
    expect(deps.submitInquiry).not.toHaveBeenCalled();
  });

  it('is INTERNAL_SERVER_ERROR when the inquiry cannot be stored', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const deps = setup();
    deps.submitInquiry.mockRejectedValueOnce(new Error('D1_ERROR'));

    await expect(
      handleStartSubmit(validSubmission, { remoteIp: null }, deps)
    ).rejects.toMatchObject({
      code: 'INTERNAL_SERVER_ERROR',
    });
  });
});
