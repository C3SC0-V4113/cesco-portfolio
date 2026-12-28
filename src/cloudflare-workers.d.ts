/** `cloudflare:workers`, reduced to the binding env the server code reads. */
declare module 'cloudflare:workers' {
  export const env: Cloudflare.Env;
}
