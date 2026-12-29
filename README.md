# cesco-portfolio

Source of [cescovalle.com](https://cescovalle.com), the portfolio of Francisco Valle, web developer.
Bilingual (Spanish default, English under `/en/`), built with Astro 7, React 19 islands, Tailwind 4
and shadcn (base-nova on Base UI), deployed to Cloudflare Workers.

## Scripts

| Command             | What it does                                                   |
| ------------------- | -------------------------------------------------------------- |
| `pnpm dev`          | Dev server (agents: `astro dev --background`)                  |
| `pnpm build`        | Production build into `dist/`                                  |
| `pnpm preview`      | Serve the build with the Cloudflare runtime                    |
| `pnpm lint`         | ESLint, including the `@shadcn/lint` design system rules       |
| `pnpm typecheck`    | `astro check`                                                  |
| `pnpm format:check` | Prettier                                                       |
| `pnpm test`         | Vitest unit tests (`tests/unit`)                               |
| `pnpm test:e2e`     | Playwright against the built site; port from `E2E_PORT` (4321) |
| `pnpm doctor`       | React Doctor                                                   |
| `pnpm check`        | lint + typecheck + format + unit tests + doctor                |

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

- `localizedPath(key, locale)` builds links, `alternatePath(path, locale)` powers the language
  switch and `hreflang` tags, `getLocale(Astro.currentLocale)` normalizes the current locale.
- A route's `published` flag adds it to `sitemap.xml`; flip it when the page ships.
- UI copy lives in `src/i18n/messages.ts`. `es` is the source; `en` must satisfy its shape.

## Structure

```
src/
  components/ui/        vendored shadcn components (install with the CLI)
  components/common/    site chrome and shared compositions: header, footer, theme toggle,
                        head scripts, site motion, case card, CTA band, draft note
  features/<feature>/   page-specific components, hooks, server and shared code
                        (home: hero, 3D mark, selected work, how band;
                        work: work index, case page, MDX case components, project queries;
                        how-i-work: page hero, phases, promises band, FAQ island;
                        about: hero with portrait, bio, timeline, stack, Checkpoint card)
  content/projects/     case studies, one MDX per locale with the same slug ({es,en}/<slug>.mdx)
  content.config.ts     the projects collection (schema in features/work/shared/project-schema.ts)
  config/site.ts        name, URL, external links and the About photo (LinkedIn/CV/photo appear when set)
  i18n/                 messages and the route map
  layouts/              base layout (meta, hreflang, skip link, ClientRouter)
  lib/                  cross-cutting helpers (theme.ts: toggle and storage)
  lib/motion/           GSAP and Lenis helpers driven by data attributes (see DESIGN.md)
  pages/                routes, robots.txt and sitemap.xml
  styles/global.css     design tokens and the few rules Tailwind cannot express
scripts/                capture-screenshots.ts (see Project screenshots)
tests/unit/             Vitest
tests/e2e/              Playwright
```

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

## Component scripts

Behaviour that depends on a component's module `<script>` (theme toggle, motion, …) is verified by
the Playwright suite, which runs against the production build (`astro build` + `astro preview` with
the Cloudflare adapter), so a script dropped from the build fails its e2e test. Check script-driven
behaviour with `pnpm run build && pnpm exec astro preview`, never only with `astro dev`.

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
