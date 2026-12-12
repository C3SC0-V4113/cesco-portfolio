import { describe, expect, it, vi } from 'vitest';

import { createRateLimiter, rateLimitKey } from '@/features/start/server/rate-limit';

describe('createRateLimiter', () => {
  it('asks the binding with the key and returns its verdict', async () => {
    const limit = vi
      .fn()
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: false });
    const check = createRateLimiter({ limit });

    await expect(check('start:203.0.113.7')).resolves.toBe(true);
    await expect(check('start:203.0.113.7')).resolves.toBe(false);
    expect(limit).toHaveBeenCalledWith({ key: 'start:203.0.113.7' });
  });

  it('allows every request without a binding', async () => {
    await expect(createRateLimiter(undefined)('start:203.0.113.7')).resolves.toBe(true);
  });

  it('lets the request through and logs when the binding errors', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const check = createRateLimiter({ limit: vi.fn().mockRejectedValue(new Error('down')) });

    await expect(check('start:x')).resolves.toBe(true);
    expect(error).toHaveBeenCalledOnce();
  });
});

describe('rateLimitKey', () => {
  it('keys on the IP, with one shared bucket when it is missing', () => {
    expect(rateLimitKey('203.0.113.7')).toBe('start:203.0.113.7');
    expect(rateLimitKey(null)).toBe('start:unknown');
  });
});
