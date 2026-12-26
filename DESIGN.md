# Design Standard

The UI/UX source of truth for cescovalle.com, Francisco Valle's portfolio. Tokens live in
`src/styles/global.css`; this file explains them and the rules for using them.

## Principles

- **Bold but calm.** Large, tight display type and full-bleed dark "stage" bands carry the
  personality. Everything around them stays quiet: one accent colour, generous space, few borders.
- **Motion as craft.** Motion explains structure and rewards attention; it never blocks reading or
  input. Reduced motion gets a complete, static page.
- **Accessible by default.** Semantic landmarks, a skip link, visible focus, labelled controls,
  44px targets for primary controls, correct `lang` and `hreflang`, AA contrast in both themes.
- **Spanish first, English equal.** Every string exists in both locales with the same shape.

## Conventions

- **Tailwind first, CSS second.** Style with Tailwind utilities on the semantic tokens below and
  with shadcn `cva` variants. No custom or BEM classes, no per-component `<style>` blocks, no inline
  `style=""`, no raw palette colours, no arbitrary values outside the theme scale.
- **What Tailwind cannot express** (preserve-3d, `@keyframes`, view-transition pseudo-elements,
  `animation-timeline`, complex masks) goes into `src/styles/global.css` as a Tailwind 4 `@utility`
  or inside `@layer components`, selected by a **data attribute**, never by a new class name.
- **Data attributes are the hooks** for TypeScript, GSAP and tests (`data-motion`, `data-theme-toggle`,
  `data-nav-link`, …). Never use classes as JS or test hooks. State is an attribute (`data-state`,
  `data-active`, `aria-current`, `aria-pressed`) styled with `data-[…]:` and `aria-[…]:` variants.
  Tests prefer roles and accessible names; `data-testid` is the last resort.
- **Astro first.** `.astro` components for static UI. React islands only for real behaviour
  (the start wizard). Motion is never React. shadcn components render in `.astro` files without a
  `client:*` directive, so they ship as static HTML with no island; only components whose Base UI
  state needs the browser are hydrated. The theme toggle is shadcn's `Button` rendered that way and
  wired by `initThemeToggle()` from `src/lib/theme.ts`.
- **TypeScript in `.ts` files.** A component `<script>` only imports from a `.ts` module and calls
  it. The one exception is the blocking `is:inline` theme bootstrap in
  `src/components/common/theme-script.astro`, which must run before first paint.
- **English code.** Identifiers, file names, comments, tests and commits are in English. UI copy
  lives in `src/i18n/messages.ts` (`en` must satisfy the shape of `es`) or in MDX content.
- **Placement.** `src/components/ui` is vendored shadcn (install with the CLI, do not hand-edit),
  `src/components/common` holds site compositions (header, footer, theme toggle),
  `src/features/<feature>/components` holds page-specific pieces.

## Colour tokens

The palette is shadcn's own token set, written in oklch, with the sketch's values normalized onto
it: cool neutrals on one hue (270) and one cobalt accent (268). Use the Tailwind utility
(`bg-…`, `text-…`, `border-…`); never a raw colour. Add a token only when no shadcn token can
carry the meaning, and justify it here.

| Token                             | Role                                         | Light                    | Dark                     |
| --------------------------------- | -------------------------------------------- | ------------------------ | ------------------------ |
| `background`, `card`              | Page and card background                     | `oklch(0.988 0.005 270)` | `oklch(0.174 0.008 270)` |
| `popover`                         | Floating surfaces                            | `oklch(0.988 0.005 270)` | `oklch(0.205 0.008 270)` |
| `foreground` (and `*-foreground`) | Body text                                    | `oklch(0.21 0.01 270)`   | `oklch(0.945 0.007 270)` |
| `muted`, `secondary`              | Component and subtle band background         | `oklch(0.953 0.005 270)` | `oklch(0.244 0.008 270)` |
| `accent`                          | Hover background                             | `oklch(0.928 0.005 270)` | `oklch(0.276 0.008 270)` |
| `muted-foreground`                | Secondary text, meta                         | `oklch(0.478 0.005 270)` | `oklch(0.8 0.008 270)`   |
| `border`                          | Separators                                   | `oklch(0.875 0.005 270)` | `oklch(0.345 0.009 270)` |
| `input`                           | Control borders (3:1 against the background) | `oklch(0.65 0.005 270)`  | `oklch(0.52 0.008 270)`  |
| `primary`, `ring`                 | Cobalt fill, accent text and links, focus    | `oklch(0.48 0.22 268)`   | `oklch(0.7 0.15 268)`    |
| `primary-foreground`              | Text on a primary fill                       | `oklch(1 0 0)`           | `oklch(0.2 0.06 268)`    |
| `destructive`                     | Errors                                       | `oklch(0.49 0.17 27)`    | `oklch(0.8 0.114 27)`    |
| `success`                         | Availability dot, positive state             | `oklch(0.49 0.125 150)`  | `oklch(0.8 0.084 150)`   |
| `chart-*`, `sidebar-*`            | shadcn defaults, kept for shadcn components  | see `global.css`         | see `global.css`         |

`success` is the only token shadcn does not ship: the availability eyebrow needs a positive colour
that is neither the accent nor destructive. Tints use opacity on these tokens (`bg-primary/10`,
`ring-success/20`, `bg-destructive/10`), hovers use shadcn's `hover:bg-primary/80`, elevation uses
Tailwind's `shadow-*`.

**Contrast** (measured from the token pairs, WCAG 2 ratio):

| Pair                                       | Light     | Dark       |
| ------------------------------------------ | --------- | ---------- |
| `foreground` on `background`               | 17.1      | 16.2       |
| `muted-foreground` on `background`/`muted` | 6.4 / 5.8 | 10.2 / 8.7 |
| `primary` as text on `background`/`muted`  | 6.8 / 6.1 | 7.0 / 6.0  |
| `primary-foreground` on `primary`          | 7.0       | 6.7        |
| `primary-foreground` on `primary/80` hover | 4.6       | 4.6        |
| `ring` against `background`                | 6.8       | 7.0        |
| `input` against `background`               | 3.1       | 3.5        |
| Button focus outline (`touch` sizes)       | 6.8       | 7.0        |
| shadcn `ring-ring/50` focus halo alone     | 2.3       | 2.6        |
| `success` / `destructive` on `background`  | 5.7 / 6.6 | 10.5 / 9.7 |

Buttons set `outline-none` in their base class, so the global `:focus-visible` outline never
reaches them and shadcn's `ring-ring/50` halo is below the 3:1 a focus indicator needs. The
`touch` and `icon-touch` sizes therefore add a solid 2px `ring` outline offset by 2px, measured
against the page background; use them for every primary control. Smaller shadcn sizes keep the
halo plus their solid 1px `border-ring`.

Because cobalt passes 4.5:1 as text in both themes, there is no separate accent-text token. In dark
the fill is a lighter cobalt with dark text: white on any cobalt light enough to read as text on
the dark background fails 4.5:1.

**Dark bands** (the sketch's "stage": hero, how-I-work band, timeline, next case) are not tokens.
Put `class="dark"` on the section and style it with the normal tokens
(`<section class="dark bg-background text-foreground">`): `.dark` redeclares every variable and the
`dark:` variant matches descendants, so the band is dark in both themes and buttons, borders and
muted text re-resolve inside it. In the dark theme a band therefore matches the page; separate it
with `border-border` or spacing. The sketch's navy dark-theme band (`#070e28`) is not reproduced;
if the owner wants it back, it is the one token worth adding (`--stage`).

**Normalization** (sketch value → token used):

| Sketch                                                         | Token                                                                                          |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `bg` / `text` / `text-2`                                       | `background` / `foreground` / `muted-foreground`                                               |
| `bg-subtle` `#f5f7fa`, `bg-comp` `#eeeff3`                     | `muted` (and `secondary`)                                                                      |
| `bg-hover` `#e6e7eb`                                           | `accent`                                                                                       |
| `sep` `#d4d6d9`                                                | `border`                                                                                       |
| `border` `#c4c6c9`, `border-strong` `#97989b`                  | `input` (darkened to reach 3:1)                                                                |
| `acc` `#2f4bdb`, `acc-text` `#2c46ce`                          | `primary` (light)                                                                              |
| dark `acc` `#3d5bc6`, dark `acc-text` `#99b5ff`                | `primary` (dark, `oklch(0.7 0.15 268)`)                                                        |
| `acc-hover`                                                    | `hover:bg-primary/80` (button default)                                                         |
| `acc-subtle`, `acc-comp`, `acc-border`                         | `primary/10`, `primary/20`, `primary/40`                                                       |
| `pass`, `pass-subtle`                                          | `success`, `success/20`                                                                        |
| `fail`, `fail-subtle`                                          | `destructive`, `destructive/10`                                                                |
| `shadow`                                                       | `shadow-md`                                                                                    |
| `stage-*`                                                      | a `class="dark"` subtree                                                                       |
| radius md 8px / lg 12px                                        | `--radius: 0.625rem`: `rounded-md` 8px, `rounded-lg` 10px                                      |
| breakpoint `30rem`                                             | `sm` (40rem)                                                                                   |
| `0.9375rem` controls / `1.0625rem` wordmark / `1.1875rem` lede | `text-sm` / `text-lg` / `text-lg`                                                              |
| `0.75rem` eyebrow, tracking `0.05em`                           | `text-xs tracking-wider`                                                                       |
| body line-height 1.6                                           | Tailwind's `text-base` (1.5); `leading-relaxed` for long prose                                 |
| display line-height 0.95–1.02                                  | `leading-none`                                                                                 |
| display tracking −0.04/−0.05em, section −0.03em                | `tracking-tighter`, `tracking-tight`                                                           |
| fluid `clamp()` display sizes                                  | responsive steps, e.g. `text-4xl sm:text-5xl md:text-6xl lg:text-7xl` (hero: 3 lines at 375px) |
| Barlow tracking `0.06em`                                       | `tracking-wider`                                                                               |

Other tokens: radii are shadcn's `--radius` with `calc(var(--radius) * factor)` derivatives
(`sm` 0.6, `md` 0.8, `lg` 1, `xl` 1.4, `2xl` 1.8, `3xl` 2.2, `4xl` 2.6). `ease-out` is overridden to
`cubic-bezier(0.23, 1, 0.32, 1)`, a stronger ease-out than Tailwind's default, for UI transitions
and motion. Breakpoints are Tailwind's defaults.

## Typography

- **Sans:** Geist for everything by default (`font-sans`, antialiased). Headings use
  `text-wrap: balance`, paragraphs `text-wrap: pretty` (set in the base layer).
- **Mono:** Geist Mono (`font-mono`) only for eyebrows, tags and meta.
- **Display:** Barlow Condensed 600 (`font-display font-semibold tracking-wider uppercase`) only for
  the "Cesco" link to Checkpoint.
- **Scale:** Tailwind's defaults; no custom text, leading or tracking tokens. Roles:

| Role                       | Classes                                                                                        |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| Hero / page display h1     | `text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold leading-none tracking-tighter`     |
| Case / closing CTA heading | `text-4xl md:text-5xl lg:text-6xl font-semibold leading-none tracking-tighter`, `max-w-[16ch]` |
| Section h2                 | `text-3xl md:text-4xl font-semibold leading-tight tracking-tight`                              |
| Lede                       | `text-lg text-muted-foreground`, `max-w-[52ch]`                                                |
| Body                       | `text-base`                                                                                    |
| Wordmark                   | `text-lg font-semibold`                                                                        |
| Nav links, buttons         | `text-sm`                                                                                      |
| Eyebrow                    | `font-mono text-xs tracking-wider uppercase text-muted-foreground`                             |

## Components

- **shadcn first.** Reach for a shadcn primitive before custom markup; install with
  `pnpm dlx shadcn@latest add <name>`.
- **Variants over `className`.** Pass `variant` and `size`; only layout classes (`ms-auto`, `w-full`)
  go in `className`. Add a `cva` variant or size only when an existing one plus layout classes
  cannot express the design.
- **Icons:** lucide, `aria-hidden="true"`, with an accessible name on the control that holds them.
- **Chrome:** the header has the wordmark (`Francisco Valle` + mono accent `//`), section links with
  `aria-current="page"` (hidden below `md`), the language switch (links to the translated route,
  current one `aria-current="true"`, only the other locale shown below `sm`), the theme toggle
  (Light/Dark, label names the action) and the "Start a project" CTA (omitted on the Start page).
  The footer has the year, GitHub, LinkedIn/CV when configured in `src/config/site.ts`, and "Cesco".
- **Buttons** (`src/components/ui/button.tsx`, vendored shadcn): use the shadcn variants as they
  are (`default` is the cobalt CTA). The only additions are two sizes, justified by the 44px target
  for primary controls:
  - `size="touch"`: 44px tall, 16px inline padding, 2px focus outline (header CTA, primary
    controls in content).
  - `size="icon-touch"`: 44px square icon button (theme toggle).
  - Anything else is an existing variant and size plus layout classes. Add a `cva` variant only
    when that cannot express the design (e.g. a button on the cobalt CTA band, when a page needs it).

## Motion

- GSAP and Lenis drive page motion; Astro `<script>` modules call typed `init…()` functions from
  `src/lib/motion/` on `astro:page-load` and tear them down on `astro:before-swap`.
- Animate only `transform` and `opacity`. Default easing is `ease-out`; small UI transitions run
  150–200ms.
- `prefers-reduced-motion: reduce` means the static end state, with no scroll smoothing.
- Component scripts are verified by e2e against the production build: every behaviour that
  depends on a module script has a Playwright test that fails if the script is missing. Check
  them with `pnpm run build && pnpm exec astro preview`, never only with `astro dev`.
- Exact timings, triggers and the pending-state rules arrive with the motion PR.

## Lint Enforcement

The `lint` script enforces these rules with `@shadcn/lint`, and each error points back to this file:

- `shadcn/no-restyle`: do not restyle a component through `className`. Layout classes such as `mt-4` and `w-full` are allowed; use a variant or size for anything else.
- `shadcn/no-raw-colors`: use semantic tokens instead of raw palette colors such as `bg-pink-500`.
- `shadcn/no-arbitrary-values`: stay on the theme scale instead of arbitrary values such as `p-[13px]`; arbitrary layout values are allowed.
- `shadcn/no-inline-styles`: do not use inline styles or `<style>` elements in components.
- `shadcn/require-static-classes`: keep component classes readable by the linter; do not interpolate them, as in `bg-${color}`.
- `shadcn/no-unknown-classes`: only use classes Tailwind can generate.

Fix a violation with a token, variant, or size from the design system, and add one to the component only when the design calls for it. Do not disable the rules.
