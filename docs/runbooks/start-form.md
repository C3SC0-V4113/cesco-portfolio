# Runbook: Start form

The Start wizard (`/empezar/`, `/en/start/`) posts to one Astro Action, `actions.start.submit`
(`POST /_actions/start.submit`). Besides the 404 page, which the Worker renders for unknown URLs,
it is the only code that runs on demand; every other page is prerendered. The flow:

1. The input is validated with `startActionInputSchema` (`src/features/start/shared/start-schema.ts`):
   length limits (raw input is also capped at twice each limit before trimming), no control
   characters in single-line fields (no header injection) and only tabs and line breaks in
   multi-line ones.
2. The `START_RATE_LIMITER` binding allows 5 submissions per IP (`CF-Connecting-IP`) per 60 s.
   Over the limit is `TOO_MANY_REQUESTS`.
3. A filled honeypot (`referenceCode`, exported as `START_HONEYPOT_FIELD`; not `company`, which
   browsers autofill) gets a fake success. Nothing is stored or sent.
4. The Turnstile token is verified with siteverify, including the hostname it was minted on. A
   failed check is `FORBIDDEN`.
5. The inquiry is inserted into D1 (`inquiries`) with both statuses `pending`. A failed insert is
   `INTERNAL_SERVER_ERROR` and no email goes out.
6. The service counts that address's inquiries in the last hour, the new one included. From the
   fourth on, both emails are skipped and recorded as `skipped`; the row is kept.
7. Otherwise the owner notification (to `INQUIRY_TO`, reply-to the visitor, with every field) and the
   visitor confirmation (in the visitor's locale, reply-to `INQUIRY_TO`) go out through Resend.
   The confirmation goes to whatever address was typed in, so it never echoes the visitor's name,
   free text or URL: only a fixed thank-you, the project type and asset labels from the fixed
   lists, and the reference id. That makes the form useless as a spam relay.
8. `email_status` and `confirmation_status` become `sent`, `failed` or `skipped`. Email failures
   never fail the request.

Code: `src/actions/start/submit.ts` wires `src/features/start/server/*` (service, store, Turnstile,
email templates) to D1, Resend and Turnstile. `src/lib/email.ts` is the Resend wrapper.

## Configuration

| Name                          | Kind                     | Where                                                      |
| ----------------------------- | ------------------------ | ---------------------------------------------------------- |
| `DB`                          | D1 binding               | `wrangler.jsonc` (`d1_databases`)                          |
| `RESEND_API_KEY`              | secret                   | `.dev.vars` locally, `wrangler secret put` in production   |
| `EMAIL_FROM`                  | secret                   | same                                                       |
| `INQUIRY_TO`                  | secret                   | same                                                       |
| `TURNSTILE_SECRET`            | secret                   | same                                                       |
| `TURNSTILE_ALLOW_TEST_SECRET` | secret (boolean)         | `.dev.vars` only, for `astro preview`; never in production |
| `START_RATE_LIMITER`          | Rate Limiting binding    | `wrangler.jsonc` (`ratelimits`)                            |
| `PUBLIC_TURNSTILE_SITE_KEY`   | public, inlined at build | build environment (shell, `.env` or Workers Builds)        |

The secrets are declared with `astro:env` in `astro.config.mjs` (`context: 'server'`,
`access: 'secret'`, optional) and read at runtime from the Worker env. They are optional on
purpose: a missing Resend setting stores the inquiry with `failed` statuses instead of crashing,
and a missing `TURNSTILE_SECRET` fails closed (`FORBIDDEN`) outside development.
`PUBLIC_TURNSTILE_SITE_KEY` defaults to Cloudflare's always-passes test site key
`1x00000000000000000000AA`, so a production build **must** set the real one. `astro build` prints a
loud `[turnstile-site-key-check]` warning whenever the key is missing or a test key; a build
showing it must not be deployed.

Worker binding types live in `worker-configuration.d.ts`; regenerate them with `pnpm cf:typegen`
after changing `wrangler.jsonc`. It is generated without the Workers runtime types, whose globals
(`Element`, `Response`, …) clash with the DOM types; the runtime types a binding needs are aliased
from `@cloudflare/workers-types` in `src/cloudflare.d.ts` (and `cloudflare:workers` is declared in
`src/cloudflare-workers.d.ts`), so add an alias there for a new binding type.
Bump `@cloudflare/workers-types` together with `compatibility_date` in `wrangler.jsonc`.

## Local setup

```bash
cp .dev.vars.example .dev.vars      # never commit .dev.vars
pnpm db:migrate:local               # creates the table in .wrangler/state
pnpm dev                            # agents: astro dev --background
```

- `astro dev` reads `.dev.vars` from the project root and uses the local D1 in `.wrangler/state`.
- `astro preview` runs the build from `dist/server/wrangler.json`, so wrangler looks for the
  secrets next to it: `cp .dev.vars dist/server/.dev.vars` after `pnpm build`. It shares the same
  local D1.
- With `TURNSTILE_SECRET=1x0000000000000000000000000000000AA` (the example value) and the default
  test site key, the widget returns the dummy token `XXXX.DUMMY.TOKEN.XXXX` and `astro dev` passes
  the check without a network call. `2x0000000000000000000000000000000AA` always fails, to test the
  error path. In development without any secret only the dummy token is accepted.
- A production build (`astro preview`) refuses test secrets and logs an error, so every submit is
  `FORBIDDEN`, unless `.dev.vars` sets `TURNSTILE_ALLOW_TEST_SECRET=true`. The opt-in also accepts
  tokens minted on `localhost` and `127.0.0.1`. Never set it on the deployed Worker.
- Without a `START_RATE_LIMITER` binding at runtime the rate-limit check is a no-op. Unit tests
  use a double.
- With `RESEND_API_KEY` empty no email is sent and rows end with `failed` statuses. To send real
  emails locally, use a Resend key; with `EMAIL_FROM` on `onboarding@resend.dev` Resend only
  delivers to the address of the Resend account.

Unit tests never touch the network: D1, Resend and Turnstile are doubles (`tests/unit/start`).

## Resend

1. Create an account at <https://resend.com> and add the domain (for example `cescovalle.com`, or a
   subdomain such as `mail.cescovalle.com` to keep the root's reputation separate).
2. Add the DNS records Resend shows in Cloudflare DNS, **DNS only** (grey cloud):
   - the DKIM `TXT` record (`resend._domainkey`),
   - the SPF `MX` and `TXT` records on the `send` subdomain,
   - optionally a DMARC `TXT` record at `_dmarc` (start with `v=DMARC1; p=none;`).
3. Wait for the domain to show **Verified**.
4. Create an API key with **Sending access** limited to that domain.
5. Set `EMAIL_FROM` to a sender on the verified domain, e.g. `Francisco Valle <hola@cescovalle.com>`,
   and `INQUIRY_TO` to the inbox that should receive inquiries.

## Turnstile

1. Cloudflare dashboard → Turnstile → **Add widget**. Hostnames: `cescovalle.com` (add `localhost`
   only if you want to test real keys locally). Mode: **Managed**.
2. Copy the **site key** into the build environment as `PUBLIC_TURNSTILE_SITE_KEY` (Workers Builds →
   Settings → Variables, or the shell that runs `pnpm build`).
3. Copy the **secret key** into the Worker secret `TURNSTILE_SECRET`.

Test keys: <https://developers.cloudflare.com/turnstile/troubleshooting/testing/>. A production
Worker refuses test secrets (log: `TURNSTILE_SECRET is a Cloudflare test secret in a production
build`) unless `TURNSTILE_ALLOW_TEST_SECRET=true`, which must stay unset in production.

Siteverify must report the hostname `cescovalle.com`; `localhost` and `127.0.0.1` count only in
development or with the opt-in. Serving the form from another hostname (for example `www.` or a
`workers.dev` preview) needs that hostname added to `TURNSTILE_PRODUCTION_HOSTNAMES` in
`src/features/start/server/turnstile.ts` and to the widget.

## Abuse limits

| Limit                                    | Where                                                                       | Change it                                                                          |
| ---------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 5 submits per IP per 60 s                | `ratelimits` in `wrangler.jsonc` (`START_RATE_LIMITER`)                     | `simple.limit`; `period` can only be 10 or 60. Counts are per Cloudflare location. |
| 3 emailed inquiries per address per hour | `EMAIL_THROTTLE_LIMIT` and `EMAIL_THROTTLE_WINDOW_MS` in `start-service.ts` | Edit the constants. Rows over the limit are stored with `skipped` statuses.        |

The rate limiter fails open: if the binding errors, the request goes on (logged), and Turnstile and
the address throttle still apply. If the address count cannot be read, the owner is still notified
and only the visitor confirmation is skipped.

## D1

The remote database exists (`wrangler d1 create cesco-portfolio`) and its id is in
`wrangler.jsonc`. It is an identifier, not a secret. To recreate it in another account, run
`pnpm exec wrangler d1 create cesco-portfolio`, decline the offer to add a binding (it would add a
second entry under another name), paste the printed `database_id` into `wrangler.jsonc` and run
`pnpm cf:typegen`.

Migrations live in `migrations/` and are generated from `src/db/schema.ts`:

```bash
pnpm db:generate          # after editing src/db/schema.ts; commit the new SQL and meta files
pnpm db:migrate:local     # apply to the local database
pnpm db:migrate:remote    # apply to production, before deploying code that needs it
```

## Deploy

```bash
pnpm build
pnpm exec wrangler deploy
```

`wrangler deploy` follows `.wrangler/deploy/config.json` to the config the adapter writes into
`dist/`, which merges `wrangler.jsonc`. The hostnames are the `routes` in `wrangler.jsonc`
(custom domains on the `cescovalle.com` zone). Apply pending migrations with
`pnpm db:migrate:remote` before deploying code that needs them.

## Secrets in production

```bash
pnpm exec wrangler secret put RESEND_API_KEY
pnpm exec wrangler secret put EMAIL_FROM
pnpm exec wrangler secret put INQUIRY_TO
pnpm exec wrangler secret put TURNSTILE_SECRET
pnpm exec wrangler secret list
```

## Inspecting inquiries

```bash
# Latest inquiries
pnpm exec wrangler d1 execute cesco-portfolio --remote --command \
  "SELECT id, datetime(created_at / 1000, 'unixepoch') AS created, locale, name, email, project_type, email_status, confirmation_status FROM inquiries ORDER BY created_at DESC LIMIT 20"

# Inquiries whose owner notification did not go out (failed, skipped or pending)
pnpm exec wrangler d1 execute cesco-portfolio --remote --command \
  "SELECT id, name, email, goal, email_status FROM inquiries WHERE email_status != 'sent' ORDER BY created_at DESC"

# One inquiry in full
pnpm exec wrangler d1 execute cesco-portfolio --remote --command \
  "SELECT * FROM inquiries WHERE id = '<id>'"
```

Use `--local` instead of `--remote` for the development database. `wrangler tail` streams the
Worker's logs, where every failure below is reported with `console.error`.

## Failure modes

| Symptom                                                        | Cause and fix                                                                                                                                                                                          |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every submit is `FORBIDDEN`                                    | `TURNSTILE_SECRET` missing (log: `TURNSTILE_SECRET is not configured`), or the build used the test site key with a real secret. Set the secret / rebuild with the real `PUBLIC_TURNSTILE_SITE_KEY`.    |
| Submits are `TOO_MANY_REQUESTS`                                | More than 5 submits from one IP within 60 s. Shared IPs (offices, carrier NAT) can hit it; raise `simple.limit` if real visitors do.                                                                   |
| Every submit is `FORBIDDEN` and the log mentions a test secret | `TURNSTILE_SECRET` is a Cloudflare test secret. Set the real one with `wrangler secret put`.                                                                                                           |
| `FORBIDDEN` with `unexpected hostname` in the log              | The token came from a hostname outside the allowlist (another site embedding the widget, or a new hostname for this one). See Turnstile above.                                                         |
| Rows with both statuses `skipped`                              | The address sent more than 3 inquiries within an hour, so nothing was emailed. Read them with the queries above.                                                                                       |
| Some submits are `FORBIDDEN`                                   | Expired or reused tokens, or siteverify timed out (5 s). The wizard should reset the widget and let the visitor retry.                                                                                 |
| Submit is `INTERNAL_SERVER_ERROR`                              | D1 insert failed: binding missing, wrong `database_id`, or migrations not applied (`no such table: inquiries`). Run `pnpm db:migrate:remote`. Nothing was emailed.                                     |
| Rows with `email_status = 'failed'`                            | Resend rejected or timed out (5 s), `RESEND_API_KEY`/`EMAIL_FROM` missing, `INQUIRY_TO` missing, or the domain is not verified. The inquiry is safe: read it with the queries above and reply by hand. |
| Rows with `confirmation_status = 'failed'`, owner `sent`       | The visitor's address bounced or Resend refused it. Write to the visitor manually if needed.                                                                                                           |
| Rows stuck in `pending`                                        | The emails ran but recording their status failed (log: `Could not record the email statuses`). Check the inbox and Resend's log for what actually went out.                                            |
| A visitor says it worked but there is no row                   | The honeypot (`referenceCode`) was filled, almost always by a bot. Bots get a fake success by design.                                                                                                  |
