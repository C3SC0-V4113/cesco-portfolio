import { describe, expect, it } from 'vitest';

import {
  isTurnstileTestSiteKey,
  TURNSTILE_DEFAULT_SITE_KEY,
  turnstileSiteKeyWarning,
} from '@/lib/turnstile-site-key';

describe('turnstileSiteKeyWarning', () => {
  it('warns about the default, a missing key and every test key', () => {
    for (const key of [TURNSTILE_DEFAULT_SITE_KEY, undefined, '', '3x00000000000000000000FF']) {
      expect(isTurnstileTestSiteKey(key)).toBe(true);
      expect(turnstileSiteKeyWarning(key)).toMatch(/must not be deployed/);
    }
  });

  it('stays quiet for a real site key', () => {
    expect(isTurnstileTestSiteKey('0x4AAAAAAABkMYinukE8nzY')).toBe(false);
    expect(turnstileSiteKeyWarning('0x4AAAAAAABkMYinukE8nzY')).toBeUndefined();
  });
});
