# Runbook: Start form

The Start wizard (`/empezar/`, `/en/start/`) posts to one Astro Action, `actions.start.submit`
(`POST /_actions/start.submit`). It is the only code that runs on demand; every page is
prerendered. The flow:

1. The input is validated with `startActionInputSchema` (`src/features/start/shared/start-schema.ts`).
2. A filled honeypot (`company`) gets a fake success; nothing is stored or sent.
3. The Turnstile token is verified with siteverify. A failed check is `FORBIDDEN`.
4. The inquiry is inserted into D1 (`inquiries`) with both statuses `pending`. A failed insert is
   `INTERNAL_SERVER_ERROR` and no email goes out.
5. The owner notification (to `INQUIRY_TO`, reply-to the visitor) and the visitor confirmation (in
   the visitor's locale, reply-to `INQUIRY_TO`) are sent through Resend.
6. `email_status` and `confirmation_status` become `sent` or `failed`. Email failures never fail
   the request.

Code: `src/actions/start/submit.ts` wires `src/features/start/server/*` (service, store, Turnstile,
email templates) to D1, Resend and Turnstile. `src/lib/email.ts` is the Resend wrapper.

## Configuration

| Name                        | Kind                     | Where                                                    |
| --------------------------- | ------------------------ | -------------------------------------------------------- |
| `DB`                        | D1 binding               | `wrangler.jsonc` (`d1_databases`)                        |
| `RESEND_API_KEY`            | secret                   | `.dev.vars` locally, `wrangler secret put` in production |
| `EMAIL_FROM`                | secret                   | same                                                     |
| `INQUIRY_TO`                | secret                   | same                                                     |
| `TURNSTILE_SECRET`          | secret                   | same                                                     |
| `PUBLIC_TURNSTILE_SITE_KEY` | public, inlined at build | build environment (shell, `.env` or Workers Builds)      |

The secrets are declared with `astro:env` in `astro.config.mjs` (`context: 'server'`,
`access: 'secret'`, optional) and read at runtime from the Worker env. They are optional on
purpose: a missing Resend setting stores the inquiry with `failed` statuses instead of crashing,
and a missing `TURNSTILE_SECRET` fails closed (`FORBIDDEN`) outside development.
`PUBLIC_TURNSTILE_SITE_KEY` defaults to Cloudflare's always-passes test site key
`1x00000000000000000000AA`, so a production build **must** set the real one.

Worker binding types live in `worker-configuration.d.ts`; regenerate them with `pnpm cf:typegen`
after changing `wrangler.jsonc`.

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
  test site key, the widget returns the dummy token `XXXX.DUMMY.TOKEN.XXXX` and the check passes
  without a network call. `2x0000000000000000000000000000000AA` always fails, to test the error
  path. In development without any secret only the dummy token is accepted.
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
Worker running with a test secret logs `Turnstile is running with a test secret.`

## D1

```bash
pnpm exec wrangler d1 create cesco-portfolio
```

Paste the printed `database_id` into `wrangler.jsonc`, replacing the placeholder
`00000000-0000-4000-8000-000000000000`, and run `pnpm cf:typegen`.

Migrations live in `migrations/` and are generated from `src/db/schema.ts`:

```bash
pnpm db:generate          # after editing src/db/schema.ts; commit the new SQL and meta files
pnpm db:migrate:local     # apply to the local database
pnpm db:migrate:remote    # apply to production, before deploying code that needs it
```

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

# Inquiries whose owner notification did not go out
pnpm exec wrangler d1 execute cesco-portfolio --remote --command \
  "SELECT id, name, email, goal FROM inquiries WHERE email_status != 'sent' ORDER BY created_at DESC"

# One inquiry in full
pnpm exec wrangler d1 execute cesco-portfolio --remote --command \
  "SELECT * FROM inquiries WHERE id = '<id>'"
```

Use `--local` instead of `--remote` for the development database. `wrangler tail` streams the
Worker's logs, where every failure below is reported with `console.error`.

## Failure modes

| Symptom                                                  | Cause and fix                                                                                                                                                                                          |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Every submit is `FORBIDDEN`                              | `TURNSTILE_SECRET` missing (log: `TURNSTILE_SECRET is not configured`), or the build used the test site key with a real secret. Set the secret / rebuild with the real `PUBLIC_TURNSTILE_SITE_KEY`.    |
| Some submits are `FORBIDDEN`                             | Expired or reused tokens, or siteverify timed out (5 s). The wizard should reset the widget and let the visitor retry.                                                                                 |
| Submit is `INTERNAL_SERVER_ERROR`                        | D1 insert failed: binding missing, wrong `database_id`, or migrations not applied (`no such table: inquiries`). Run `pnpm db:migrate:remote`. Nothing was emailed.                                     |
| Rows with `email_status = 'failed'`                      | Resend rejected or timed out (5 s), `RESEND_API_KEY`/`EMAIL_FROM` missing, `INQUIRY_TO` missing, or the domain is not verified. The inquiry is safe: read it with the queries above and reply by hand. |
| Rows with `confirmation_status = 'failed'`, owner `sent` | The visitor's address bounced or Resend refused it. Write to the visitor manually if needed.                                                                                                           |
| Rows stuck in `pending`                                  | The emails ran but recording their status failed (log: `Could not record the email statuses`). Check the inbox and Resend's log for what actually went out.                                            |
| A visitor says it worked but there is no row             | The honeypot was filled (autofill or a bot). Bots get a fake success by design.                                                                                                                        |
