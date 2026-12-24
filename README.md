# cesco-portfolio

Source of [cescovalle.com](https://cescovalle.com), the portfolio of Francisco Valle, web developer.
Bilingual (Spanish default, English under `/en/`), built with Astro 7, React 19 islands, Tailwind 4
and shadcn (base-nova on Base UI), deployed to Cloudflare Workers.

## Scripts

| Command             | What it does                                                                          |
| ------------------- | ------------------------------------------------------------------------------------- |
| `pnpm dev`          | Dev server (agents: `astro dev --background`)                                         |
| `pnpm build`        | Production build into `dist/`, then `scripts/check-built-scripts.mjs` (see Structure) |
| `pnpm preview`      | Serve the build with the Cloudflare runtime                                           |
| `pnpm lint`         | ESLint, including the `@shadcn/lint` design system rules                              |
| `pnpm typecheck`    | `astro check`                                                                         |
| `pnpm format:check` | Prettier                                                                              |
| `pnpm test`         | Vitest unit tests (`tests/unit`)                                                      |
| `pnpm test:e2e`     | Playwright against the built site; port from `E2E_PORT` (4321)                        |
| `pnpm doctor`       | React Doctor                                                                          |
| `pnpm check`        | lint + typecheck + format + unit tests + doctor                                       |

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
                        head scripts, site motion, case card, CTA band
  features/<feature>/   page-specific components, hooks, server and shared code
                        (home: hero, 3D mark, selected work, how band, featured data)
  config/site.ts        name, URL and external links (LinkedIn/CV appear when set)
  i18n/                 messages and the route map
  layouts/              base layout (meta, hreflang, skip link, ClientRouter)
  lib/                  cross-cutting helpers (theme.ts: toggle and storage)
  lib/motion/           GSAP and Lenis helpers driven by data attributes (see DESIGN.md)
  pages/                routes, robots.txt and sitemap.xml
  styles/global.css     design tokens and the few rules Tailwind cannot express
scripts/                post-build check: every referenced script chunk exists, and every page
                        with a known hook (data-theme-toggle, …) ships the module that wires it
tests/unit/             Vitest
tests/e2e/              Playwright
```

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
