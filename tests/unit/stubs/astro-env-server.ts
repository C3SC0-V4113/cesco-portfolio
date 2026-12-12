/** Vitest stand-in for `astro:env/server`; tests override it with `vi.mock`. */
export const RESEND_API_KEY: string | undefined = undefined;
export const EMAIL_FROM: string | undefined = undefined;
export const INQUIRY_TO: string | undefined = undefined;
export const TURNSTILE_SECRET: string | undefined = undefined;
export const TURNSTILE_ALLOW_TEST_SECRET: boolean = false;
