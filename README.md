# cesco-portfolio

Source of [cescovalle.com](https://cescovalle.com), the portfolio of Francisco Valle, web developer.
Bilingual (Spanish default, English under `/en/`), built with Astro 7, React 19 islands, Tailwind 4
and shadcn (base-nova on Base UI), deployed to Cloudflare Workers.

**Before launch:** `docs/pending.md` (in Spanish) lists every draft section, missing personal
detail, placeholder screenshot and Cloudflare/Resend/Turnstile setup step left for the owner.

## Scripts

| Command                  | What it does                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------- |
| `pnpm dev`               | Dev server (agents: `astro dev --background`)                                         |
| `pnpm build`             | Production build into `dist/`, then `scripts/check-built-scripts.mjs` (see Structure) |
| `pnpm preview`           | Serve the build with the Cloudflare runtime                                           |
| `pnpm lint`              | ESLint, including the `@shadcn/lint` design system rules                              |
| `pnpm typecheck`         | `astro check`                                                                         |
| `pnpm format:check`      | Prettier                                                                              |
| `pnpm test`              | Vitest unit tests (`tests/unit`)                                                      |
| `pnpm test:e2e`          | Playwright against the built site; port from `E2E_PORT` (4321)                        |
| `pnpm doctor`            | React Doctor                                                                          |
| `pnpm check`             | lint + typecheck + format + unit tests + doctor                                       |
| `pnpm db:generate`       | Generate a D1 migration from `src/db/schema.ts` (drizzle-kit)                         |
| `pnpm db:migrate:local`  | Apply migrations to the local D1 in `.wrangler/state`                                 |
| `pnpm db:migrate:remote` | Apply migrations to the production D1                                                 |
| `pnpm cf:typegen`        | Regenerate `worker-configuration.d.ts` from `wrangler.jsonc`                          |

## Routes and i18n

Spanish is the default locale without a prefix; English lives under `/en/`. All localized URLs are
defined once in `src/i18n/routes.ts`:

| Key     | Spanish            | English            |
| ------- | ------------------ | ------------------ |
| `home`  | `/`                | `/en/`             |
| `work`  | `/trabajo/`        | `/en/work/`        |
| case    | `/trabajo/<slug>/` | `/en/work/<slug>/` |
| `how`   | `/como-trabajo/`   | `/en/how-i-work/`  |
| `about` | `/sobre-mi/`       | `/en/about/`       |
| `start` | `/empezar/`        | `/en/start/`       |
| 404     | any unknown path   | any `/en/…` path   |

- `localizedPath(key, locale)` builds links, `alternatePath(path, locale)` powers the language
  switch and `hreflang` tags, `getLocale(Astro.currentLocale)` normalizes the current locale.
- A route's `published` flag adds it to `sitemap.xml`; flip it when the page ships. Every route is
  published; case pages are added from the collection. `robots.txt` points to the sitemap.
- `src/pages/404.astro` is the only page rendered on demand: the Worker serves it for every
  unknown URL and picks the locale from the path (`localeFromPath`). It is `noindex` and has no
  canonical or hreflang.
- Each page passes its own `title` and `description` to `BaseLayout`, which adds the canonical,
  hreflang (`es`, `en`, `x-default` → Spanish) and Open Graph tags; `tests/e2e/seo.spec.ts` checks
  they are unique per page and locale.
- UI copy lives in `src/i18n/messages.ts`. `es` is the source; `en` must satisfy its shape.

## Structure

```
src/
  actions/              Astro Actions, one per file, composed per namespace in actions/index.ts
                        (start.submit and the 404 are the only on-demand code; action-error.ts maps errors)
  db/                   Drizzle schema and getDb for D1 (inquiries table)
  components/ui/        vendored shadcn components (install with the CLI)
  components/common/    site chrome and shared compositions: header, footer, theme toggle,
                        head scripts, site motion, case card, CTA band, draft note
  features/<feature>/   page-specific components, hooks, server and shared code
                        (home: hero, 3D mark, selected work, how band;
                        work: work index, case page, MDX case components, project queries;
                        how-i-work: page hero, phases, promises band, FAQ island;
                        about: hero with portrait, bio, timeline, stack, Checkpoint card;
                        start: shared wizard schema, inquiry service, Turnstile, email templates;
                        not-found: the 404 page)
  content/projects/     case studies, one MDX per locale with the same slug ({es,en}/<slug>.mdx)
  content.config.ts     the projects collection (schema in features/work/shared/project-schema.ts)
  config/site.ts        name, URL, external links and the About photo (LinkedIn/CV/photo appear when set)
  i18n/                 messages and the route map
  layouts/              base layout (meta, hreflang, skip link, ClientRouter)
  lib/                  cross-cutting helpers (theme.ts: toggle and storage)
  lib/motion/           GSAP and Lenis helpers driven by data attributes (see DESIGN.md)
  pages/                routes, the 404, robots.txt, sitemap.xml and the dev-only OG card (og/)
  styles/global.css     design tokens and the few rules Tailwind cannot express
migrations/             D1 migrations generated by drizzle-kit
public/og/              Open Graph images, generated by scripts/capture-og.ts
scripts/                Playwright capture scripts (case screenshots, OG images)
docs/pending.md         owner to-do list before launch (Spanish)
docs/runbooks/          operational runbooks (start-form.md: Resend, Turnstile, D1, secrets)
scripts/                post-build check: every referenced script chunk exists, and every page
                        with a known hook (data-theme-toggle, …) ships the module that wires it
tests/unit/             Vitest (tests/unit/stubs stand in for Astro and Cloudflare virtual modules)
tests/e2e/              Playwright (support/site-pages.ts lists every published page)
```

## Start form server

The Start wizard posts to `actions.start.submit`. The inquiry is stored in D1 first, then the owner
notification and the visitor confirmation go out through Resend; email failures only mark the row
(`email_status`, `confirmation_status`). A per-IP rate limit, Turnstile, a honeypot and a per-address email throttle keep bots and spam out. Secrets are typed
with `astro:env`; copy `.dev.vars.example` to `.dev.vars` for local work. Setup, secrets,
migrations, inspection queries and failure modes: `docs/runbooks/start-form.md`.

## Adding a case study

1. Copy an existing pair, e.g. `src/content/projects/{es,en}/lumen.mdx`, to
   `{es,en}/<slug>.mdx`. The slug is the URL (`/trabajo/<slug>/`, `/en/work/<slug>/`) and must
   match in both locales.
2. Capture its screenshots (see "Project screenshots") into `src/assets/projects/<slug>/` and
   point `cover`, `coverDark` and `shots` at them.
3. Fill the frontmatter (`order`, `featured`, `status`, `links`, facts) and the chapters. List
   any unfinished chapter in `draft` and mark it `<Chapter … draft>`.
4. `pnpm test` checks the twin, the draft keys and the schema; the sitemap, the work index, the
   next-case band and the e2e audits pick the new page up on their own.

## Case studies

Each project is `src/content/projects/es/<slug>.mdx` plus its English twin `en/<slug>.mdx` (a unit
test fails when one is missing). The frontmatter follows `createProjectSchema`; `featured`
projects appear on the home, `order` sets the grid and next-case order. The body is a sequence of
`<Chapter n={…} title="…">` blocks using the MDX components described in `DESIGN.md`. List
sections still waiting for real content in `draft`: the dev server shows a "borrador" badge on
chapters marked `draft`, and `pnpm build` prints every draft list as a warning. Draft keys are the
slug of the chapter's English title (`<Chapter n={5} title="Outcome" draft>` → `outcome`) or
`screenshots` for placeholder captures; a unit test checks that the chapters flagged `draft` in
the body match the list, in both locales. The How I work page lists its unfinished sections in
`howDrafts` (`src/features/how-i-work/server/drafts.ts`) and the About page in `aboutDrafts`
(`src/features/about/server/drafts.ts`, currently `bio` and `timeline`), with the same badge and
build warning.

## Project screenshots

`scripts/capture-screenshots.ts` refreshes the case-study screenshots with Playwright at a
1440×900 viewport, in light and dark (emulated `prefers-color-scheme`), with reduced motion:

```bash
node scripts/capture-screenshots.ts                       # the default Checkpoint targets
node scripts/capture-screenshots.ts 'lumen/home=https://example.com/' --themes=light
```

Each target is `<project>/<name>=<url>`; append `|<css selector>` to capture the first link that
matches on that page (for example the newest article of a listing). Sites that ignore the system
colour scheme and read a stored theme instead take `--theme-storage=<localStorage key>` (Lumen:
`--theme-storage=lumen:site:theme`). Files land in
`src/assets/projects/<project>/<name>-<theme>.jpg` (`--out=<dir>` to change it) and are imported
by the project's MDX frontmatter (`cover`, `coverDark`, `shots`), so Astro optimizes them at build.

## Open Graph images

`public/og/og-es.png` and `og-en.png` (1200×630) are screenshots of the development-only page
`src/pages/og/[card].astro` (`/og/card-es/`, `/og/card-en/`; production builds no paths for it).
Regenerate and commit them after changing the home headline, the name or the dark-theme tokens:

```bash
node scripts/capture-og.ts                  # starts astro dev on port 4329 and stops it after
node scripts/capture-og.ts --base=http://127.0.0.1:4321   # reuse a running dev server
```

## End-to-end tests

`pnpm test:e2e` builds the site and runs Playwright against `astro preview` in Chromium, Firefox and
WebKit. Suites tagged `@chromium-only` check things that do not depend on the engine and run once:
`audit.spec.ts` (axe on every page × locale × theme × motion mode), the Start wizard's axe states
in `start.spec.ts`, and `seo.spec.ts` (head tags, sitemap and OG images).

## Runbooks and pending work

- `docs/runbooks/start-form.md`: the Start form's Worker setup, secrets, migrations, inspection
  queries and failure modes.
- `docs/pending.md`: what the owner still has to write, supply or configure before launch.

## Conventions

See `DESIGN.md` for tokens and UI rules and `AGENTS.md` for the agent workflow. In short:
Tailwind utilities on semantic tokens first, data attributes as JS and test hooks, Astro components
by default with React only for real behaviour, English code, Conventional Commits.

<!-- BEGIN:purrfold-managed -->

## Quality

```bash
pnpm run lint
pnpm run typecheck
pnpm run format:check
pnpm run test
pnpm run doctor
pnpm run check
```

## Tooling

- Astro project with TypeScript, Tailwind, and React islands.
- shadcn UI initialized through the shadcn CLI.
- ESLint flat config with strict Astro, React, import ordering, and Prettier integration.
- `@shadcn/lint` enforcing the design system rules in `DESIGN.md`.
- React Doctor and React Scan.
- Vitest and React Testing Library.
- Playwright E2E testing.
- Conventional commit linting.

## shadcn MCP

purrfold attempted shadcn MCP setup during scaffold.

Manual setup commands for this package manager:

```bash
pnpm dlx shadcn@latest mcp init --client claude
pnpm dlx shadcn@latest mcp init --client codex
pnpm dlx shadcn@latest mcp init --client opencode
```

Codex may require user-level configuration in `~/.codex/config.toml`:

```toml
[mcp_servers.shadcn]
command = "pnpm"
args = ["dlx", "shadcn@latest", "mcp"]
```

## shadcn Presets

purrfold forwards additional shadcn CLI arguments, including official presets:

```bash
npx purrfold@latest my-app --shadcn-args --preset b3REw8vwo --yes
npx purrfold@latest my-app --shadcn-args --preset b1sSLwZVp --yes
npx purrfold@latest my-app --shadcn-args --preset b2qMI9ufY --yes
npx purrfold@latest my-app --shadcn-args --preset b5eH0WVTX --yes
```

## Agent Docs

- `AGENTS.md`: agent workflow and quality gates.
- `DESIGN.md`: generic UI/UX guardrails.
- `.agents/skills`: agent skills downloaded by `skills.sh` from their published sources. If any are missing, rerun `sh skills.sh`.
- `CLAUDE.md`: Claude Code pointer to `AGENTS.md`.

<!-- END:purrfold-managed -->
