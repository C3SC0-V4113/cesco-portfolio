/**
 * The few Workers runtime types the server code uses.
 *
 * `worker-configuration.d.ts` is generated without runtime types
 * (`pnpm cf:typegen`), because the full runtime declares globals such as
 * `Element` and `Response` that clash with the DOM types used by the
 * client code and the tests. These aliases pull only what the bindings in
 * `wrangler.jsonc` need from `@cloudflare/workers-types` as a module.
 */
import type {
  D1Database as WorkersD1Database,
  RateLimit as WorkersRateLimit,
} from '@cloudflare/workers-types';

declare global {
  type D1Database = WorkersD1Database;
  type RateLimit = WorkersRateLimit;
}
