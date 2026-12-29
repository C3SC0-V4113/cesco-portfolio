/**
 * Cloudflare's documented Turnstile test site keys
 * (https://developers.cloudflare.com/turnstile/troubleshooting/testing/).
 */
export const TURNSTILE_TEST_SITE_KEYS = [
  '1x00000000000000000000AA',
  '2x00000000000000000000AB',
  '1x00000000000000000000BB',
  '2x00000000000000000000BB',
  '3x00000000000000000000FF',
] as const;

/** The default `PUBLIC_TURNSTILE_SITE_KEY`: always passes, for local work only. */
export const TURNSTILE_DEFAULT_SITE_KEY = TURNSTILE_TEST_SITE_KEYS[0];

export function isTurnstileTestSiteKey(siteKey: string | undefined): boolean {
  return (
    siteKey === undefined ||
    siteKey === '' ||
    TURNSTILE_TEST_SITE_KEYS.some((key) => key === siteKey)
  );
}

/**
 * The warning `astro build` prints when the bundle would ship a test site key:
 * the widget would pass every visitor and the real secret would then reject
 * every submission.
 */
export function turnstileSiteKeyWarning(siteKey: string | undefined): string | undefined {
  if (!isTurnstileTestSiteKey(siteKey)) return undefined;
  return [
    '',
    '!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!',
    `PUBLIC_TURNSTILE_SITE_KEY is ${siteKey ? `the Cloudflare test key ${siteKey}` : 'not set (the test key is used)'}.`,
    'This build must not be deployed: set the real site key in the build',
    'environment. See docs/runbooks/start-form.md.',
    '!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!',
  ].join('\n');
}
