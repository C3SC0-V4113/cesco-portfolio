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
  (theme toggle, the start wizard). Motion is never React.
- **English code.** Identifiers, file names, comments, tests and commits are in English. UI copy
  lives in `src/i18n/messages.ts` (`en` must satisfy the shape of `es`) or in MDX content.
- **Placement.** `src/components/ui` is vendored shadcn (install with the CLI, do not hand-edit),
  `src/components/common` holds site compositions (header, footer, theme toggle),
  `src/features/<feature>/components` holds page-specific pieces.

## Colour tokens

Use the Tailwind utility (`bg-…`, `text-…`, `border-…`). Sketch names are in brackets.

| Utility suffix       | Role                                      | Light     | Dark      |
| -------------------- | ----------------------------------------- | --------- | --------- |
| `background`         | Page background [bg]                      | `#fafbff` | `#0f1014` |
| `foreground`         | Body text [text]                          | `#16181d` | `#eaedf2` |
| `card`, `popover`    | Raised surfaces                           | `#fafbff` | `#0f1014` |
| `surface-subtle`     | Subtle band background [bg-subtle]        | `#f5f7fa` | `#16171b` |
| `muted`, `secondary` | Component background [bg-comp]            | `#eeeff3` | `#1f2024` |
| `accent`             | Hover background [bg-hover]               | `#e6e7eb` | `#26282c` |
| `muted-foreground`   | Secondary text, meta [text-2]             | `#5c5d60` | `#bbbec3` |
| `border`             | Separators [sep]                          | `#d4d6d9` | `#37393e` |
| `input`              | Control borders [border]                  | `#c4c6c9` | `#46484c` |
| `border-strong`      | Hovered control borders [border-strong]   | `#97989b` | `#67696e` |
| `primary`, `ring`    | Cobalt accent fill, focus ring [acc]      | `#2f4bdb` | `#3d5bc6` |
| `primary-hover`      | Accent fill hover [acc-hover]             | `#273fc7` | `#334db0` |
| `primary-foreground` | Text on accent [on-acc]                   | `#ffffff` | `#ffffff` |
| `accent-text`        | Accent-coloured text and links [acc-text] | `#2c46ce` | `#99b5ff` |
| `accent-subtle`      | Accent tint background [acc-subtle]       | `#e8efff` | `#0f1b49` |
| `accent-muted`       | Stronger accent tint [acc-comp]           | `#dde7ff` | `#132257` |
| `accent-border`      | Accent outline [acc-border]               | `#adc4ff` | `#293f8f` |
| `success`            | Positive state, availability dot [pass]   | `#157337` | `#97cda1` |
| `success-subtle`     | Positive tint [pass-subtle]               | `#e7f4e9` | `#13261a` |
| `destructive`        | Errors [fail]                             | `#ac2624` | `#ffa196` |
| `destructive-subtle` | Error tint [fail-subtle]                  | `#ffebe8` | `#3a1714` |

**Stage** tokens paint the full-bleed dark bands (hero, how-I-work band, timeline, next case). They
stay dark in both themes:

| Utility suffix       | Role                     | Light                       | Dark                      |
| -------------------- | ------------------------ | --------------------------- | ------------------------- |
| `stage`              | Band background          | `#0f1014`                   | `#070e28`                 |
| `stage-foreground`   | Band text                | `#f3f5fa`                   | `#f3f5fa`                 |
| `stage-muted`        | Band secondary text      | `#bbbec3`                   | `#bbbec3`                 |
| `stage-accent`       | Band accent text         | `#99b5ff`                   | `#99b5ff`                 |
| `stage-border`       | Band separators          | `#2d2f33`                   | `#182865`                 |
| `stage-button`       | Button on a band         | `#26282c`                   | `#132257`                 |
| `stage-button-hover` | Button hover on a band   | `#37393e`                   | `#1f3277`                 |
| `stage-glow`         | Glow behind band content | `oklch(0.55 0.2 268 / .55)` | `oklch(0.6 0.2 268 / .5)` |

Other tokens: `shadow-surface` (the sketch shadow, heavier in dark), `rounded-md` 8px,
`rounded-lg` 12px, `rounded-sm` 6px, `ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)`, breakpoint
`xs` = 30rem (alongside Tailwind's `sm` 40rem, `md` 48rem, `lg` 64rem). Chart and sidebar tokens
stay defined for shadcn components.

## Typography

- **Sans:** Geist for everything by default. Body is `text-base` (1rem / 1.6), antialiased.
  Headings use `text-wrap: balance`, paragraphs `text-wrap: pretty` (set in the base layer).
- **Mono:** Geist Mono (`font-mono`) only for eyebrows, tags and meta.
- **Display:** Barlow Condensed 600 (`font-display`, `tracking-display`, uppercase) only for the
  "Cesco" link to Checkpoint.

| Utility                | Size                                      | Line height | Tracking | Use                                |
| ---------------------- | ----------------------------------------- | ----------- | -------- | ---------------------------------- |
| `text-display-hero`    | `clamp(2.75rem, 5.2vw + 0.5rem, 5.25rem)` | 0.98        | -0.04em  | Home hero h1 (600)                 |
| `text-display-about`   | `clamp(2.75rem, 6vw + 0.5rem, 6rem)`      | 0.95        | -0.05em  | About hero h1 (600)                |
| `text-display-page`    | `clamp(2.5rem, 5vw + 0.5rem, 5rem)`       | 1           | -0.045em | Work, How I work h1                |
| `text-display-cta`     | `clamp(2.25rem, 4vw + 1rem, 4rem)`        | 1.02        | -0.04em  | Closing CTA h2, max 14ch           |
| `text-display-case`    | `clamp(2.25rem, 4.5vw + 0.5rem, 4rem)`    | 1.02        | -0.04em  | Case study h1, max 16ch            |
| `text-heading-section` | `clamp(1.75rem, 2vw + 1rem, 2.5rem)`      | 1.1         | -0.03em  | Section h2 (600)                   |
| `text-lede`            | 1.1875rem                                 | 1.55        |          | Lede, `muted-foreground`, ~46–56ch |
| `text-wordmark`        | 1.0625rem                                 | 1.4         | -0.01em  | Header wordmark (600)              |
| `text-control`         | 0.9375rem                                 | 1.6         |          | Nav links and buttons              |
| `text-eyebrow`         | 0.75rem                                   | 1.4         | 0.05em   | Mono uppercase eyebrow             |

## Components

- **shadcn first.** Reach for a shadcn primitive before custom markup; install with
  `pnpm dlx shadcn@latest add <name>`.
- **Variants over `className`.** Pass `variant` and `size`; only layout classes (`ms-auto`, `w-full`)
  go in `className`. When the design needs a new look, add a `cva` variant rather than restyling.
- **Icons:** lucide, `aria-hidden="true"`, with an accessible name on the control that holds them.
- **Chrome:** the header has the wordmark (`Francisco Valle` + mono accent `//`), section links with
  `aria-current="page"` (hidden below `md`), the language switch (links to the translated route,
  current one `aria-current="true"`, only the other locale shown below `xs`), the theme toggle
  (Light/Dark, label names the action) and the "Start a project" CTA (omitted on the Start page).
  The footer has the year, GitHub, LinkedIn/CV when configured in `src/config/site.ts`, and "Cesco".
- **Buttons** (`src/components/ui/button.tsx`; add variants and sizes, never change existing ones):
  - `variant="primary"`: cobalt fill, hover on `primary-hover`, `active` scale .97 (none under
    reduced motion). Use it for site CTAs instead of shadcn's `default`.
  - `size="cta"`: 40px tall, 18px inline padding, `text-control`, `rounded-md` (header CTA).
  - `size="touch"`: the same at 44px, for primary controls in page content.
  - `size="icon-cta"`: 40px square icon button that lines up with the CTA (theme toggle).
  - Still to add when a page first needs them: the sketch's `line`, `stage` and `on-accent`
    variants and the `link-arrow` style.

## Motion

- GSAP and Lenis drive page motion; Astro `<script>` modules call typed `init…()` functions from
  `src/lib/motion/` on `astro:page-load` and tear them down on `astro:before-swap`.
- Animate only `transform` and `opacity`. Default easing is `ease-out`; small UI transitions run
  150–200ms.
- `prefers-reduced-motion: reduce` means the static end state, with no scroll smoothing.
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
