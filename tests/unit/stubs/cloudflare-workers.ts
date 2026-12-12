/** Vitest stand-in for `cloudflare:workers`; tests override it with `vi.mock`. */
export const env: Partial<Cloudflare.Env> = {};
