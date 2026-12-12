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
| `draft`              | Draft badge background (dev only)         | `#fbf0dc` | `#3a2a0a` |
| `draft-foreground`   | Draft badge text                          | `#6b4300` | `#f5cf8a` |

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
| `stage-success`      | Availability dot on band | `#97cda1`                   | `#97cda1`                 |
| `stage-success-ring` | Ring around that dot     | `oklch(0.6 0.12 150 / .3)`  | same                      |

The cobalt CTA band's light button uses `on-primary` (`#ffffff`), `on-primary-foreground`
(`#111f63`) and `on-primary-hover` (`#e8efff`), the same in both themes. The 3D `//` mark on the
home stage paints with `--stage-mark`, `--stage-mark-back`, `--stage-mark-front-from/-to`,
`--stage-mark-highlight` and `--stage-mark-floor`; they are only read by the `[data-layer]` and
`[data-mark-floor]` rules in `global.css`, so they have no utility.

Other tokens: `shadow-surface` (the sketch shadow, heavier in dark), `shadow-deck` (floating
screenshots: work deck cards, case shots), `rounded-md` 8px,
`rounded-lg` 12px, `rounded-sm` 6px, `ease-out` = `cubic-bezier(0.23, 1, 0.32, 1)`, breakpoints
`narrow` = 22.5rem (below it the header drops its CTA), `xs` = 30rem, `cards` = 56rem (case cards go two-up), `split` = 60rem (two-column hero and how
band, same threshold as `data-speed` parallax), alongside Tailwind's `sm` 40rem, `md` 48rem and
`lg` 64rem. `perspective-mark` (900px) is the depth of the hero's 3D mark. Chart and sidebar
tokens stay defined for shadcn components.

**Surfaces.** Put `data-surface="stage"` on dark bands and `data-surface="accent"` on the cobalt
band: links inside them get a `stage-accent` or white focus outline, since the cobalt ring
disappears there.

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
| `text-heading-band`    | `clamp(2rem, 3vw + 1rem, 3.25rem)`        | 1.05        | -0.035em | How band h2 (600), max 14ch        |
| `text-heading-step`    | `clamp(1.5rem, 1.5vw + 1rem, 2.125rem)`   | 1.15        | -0.025em | How band step h3 (600)             |
| `text-heading-card`    | 1.25rem                                   | 1.3         | -0.015em | Case card title (600)              |
| `text-body-lg`         | 1.0625rem                                 | 1.6         |          | How band step body                 |
| `text-display-number`  | `clamp(5rem, 9vw, 8.5rem)`                | 1           | -0.05em  | How band step number (600)         |
| `text-heading-chapter` | 1.75rem                                   | 1.15        | -0.025em | Case chapter h2 (600)              |
| `text-display-next`    | `clamp(2rem, 4vw + 0.5rem, 3.5rem)`       | 1.05        | -0.035em | Next-case band project name (600)  |
| `text-metric`          | 1.75rem                                   | 1.2         |          | Case metrics figures (600)         |
| `text-meta`            | 0.8125rem                                 | 1.5         |          | Project count, captions            |
| `text-label`           | 0.6875rem                                 | 1.4         | 0.05em   | Mono uppercase fact/compare labels |
| `text-code`            | 0.8125rem                                 | 1.65        |          | Case code excerpts (mono)          |
| `text-deco-band`       | `clamp(14rem, 34vw, 32rem)`               | 1           | -0.08em  | Decorative `//` behind a band      |
| `text-deco-cta`        | `clamp(10rem, 22vw, 20rem)`               | 1           | -0.08em  | Decorative `//` on the CTA band    |
| `text-display-phase`   | `clamp(4rem, 8vw, 7.5rem)`                | 0.9         | -0.05em  | How I work outlined phase number   |
| `text-heading-item`    | 1.375rem                                  | 1.25        | -0.02em  | Promise titles on a stage band     |
| `text-callout`         | 0.9375rem                                 | 1.6         |          | A phase's "You get:" note          |

Outlined display text uses the `text-stroke` utility (transparent fill, 1.5px `border` stroke)
and `text-stroke-<colour>` to change the stroke, e.g.
`group-data-active/phase:text-stroke-accent-text` on the current phase number.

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
  The header stays on one line at every width: below `sm` and between `md` and `lg` the CTA shows
  only its first word (`chrome.startCtaShort`, "Empezar"/"Start") while its accessible name stays
  the full label; below `xs` the gaps and the CTA padding tighten; below `narrow` (under 360px)
  the CTA is dropped, since the page's own CTAs remain.
  The footer has the year, GitHub, LinkedIn/CV when configured in `src/config/site.ts`, and "Cesco".
- **Case card** (`src/components/common/case-card.astro`): media box, title (a stretched link, so
  the whole card is clickable while the name stays the title), mono stack line, labels with an
  accent dot ("Proyecto propio", "En desarrollo") and a summary. Media goes in the `media` slot;
  without it a neutral `bg-muted` box shows the project name. `featured` widens the media to 16/6
  (16/10 below `cards`). Hover lifts the media 3px, zooms it to 1.03 and shows a "Ver caso →" pill
  (also on keyboard focus); no transforms under reduced motion.
- **Case card media** gets `transitionName` (`case-media-<slug>`), shared with the case page
  screenshot so the media morphs into it on navigation (520ms `ease-out`, grouped by the
  `case-media` view-transition class on `[data-case-media]`/`[data-case-shot]`), while the page
  itself crossfades in 260ms; motion allowed only.
- **Work and case pages** (`src/features/work/components`): the work hero with the deck fan
  (`work-deck.astro`), the grid of every project, and the case page (breadcrumb, hero with the
  facts `dl`, the stage screenshot band, chapters with a sticky nav at `lg`, and the next-case band,
  or the CTA band when there is no other case). Screenshots follow the theme through
  `project-media.astro` (`coverDark`, `srcDark`).
- **Case MDX components** (`src/features/work/components/mdx`), passed to `<Content components>`,
  so case MDX uses them without imports: `<Chapter n={1} title="…" draft>` (anchor `#ch-<n>`;
  the nav is read from these tags), `<Decisions items>`, `<CodeExcerpt label code>` (focusable,
  scrolls; comments `muted-foreground`, keywords `accent-text`), `<Compare items>`,
  `<Metrics label items caption>`, `<Gallery shots label>` (styled for the stage band) and
  `<DraftNote />` (`src/components/common/draft-note.astro`, also used outside cases), an inline
  `draft` badge rendered only by the dev server; `astro build` warns
  with every case section listed in a project's `draft` frontmatter instead.
- **How I work page** (`src/features/how-i-work/components`): page hero, the phases (rail, dots,
  outlined numbers with `data-speed` parallax, a "You get:" note each), the "What you can
  expect" stage band (marked with `<DraftNote />` while `expect` is listed in `howDrafts`, in
  `src/features/how-i-work/server/drafts.ts`; `astro build` warns once about it instead), the FAQ
  and the CTA band.
- **About page** (`src/features/about/components`): hero with the portrait (`siteConfig.photo`
  when set; otherwise only the `data-portrait-glow` stage glow, plus a dashed "Tu foto" pill in
  development, and the figure is `aria-hidden`), the bio, the stage timeline, the stack chips (the sketch's list minus React Router, which no project
  uses), the
  "Outside of code" card (a stretched "Ir a Checkpoint" link to `siteConfig.checkpoint`, same tab,
  with the Cesco seal drifting at `data-speed="0.2"`) and the CTA band. The bio and the timeline
  carry `<DraftNote />` while `bio` and `timeline` are listed in `aboutDrafts`
  (`src/features/about/server/drafts.ts`; `astro build` warns once about them instead).
- **Accordion** (`src/components/ui/accordion.tsx`): the FAQ uses `size="lg"` on
  `AccordionTrigger` (64px minimum, `text-lg`) and `AccordionContent` (`text-base`,
  `muted-foreground`, 60ch, no height animation under reduced motion: `motion-reduce:animate-none`
  is part of `size="lg"` only, so a default-size accordion still animates; add it to any new
  size), plus
  `indicator="plus"` for the plus/minus icon. Wrap the list in a `border-y` box for the outer
  rules. It renders as a `client:idle` React island with `hiddenUntilFound`: answers are in the
  server HTML, and once the island hydrates closed answers become `hidden="until-found"`, so
  find-in-page opens them.
- **Start wizard** (`src/features/start/components`): a `client:only` React island on `/empezar/`
  and `/en/start/` (the header drops its CTA there). `useStartFormController`
  (`src/features/start/hooks`) owns React Hook Form, the step, the `cesco-start-draft` localStorage
  draft and the submit to `actions.start.submit`; the `Wizard` compound (`Root`, `Progress`, `Form`,
  `Viewport`, `Step`, `Heading`, `Nav`, `Summary`, `SummaryItem`, `Done`) only renders it. Steps
  use the shadcn Field family with radio and checkbox choice cards. Hooks: `data-wizard-step`,
  `data-wizard-viewport` (its height follows the step, 320ms `ease-out`, none under reduced motion,
  from `global.css`), `data-wizard-summary`, `data-wizard-done`, `data-start-form`,
  `data-start-error` and `data-turnstile`. The submit button is a native `<button>` styled with
  `cn(buttonVariants(…))`: while sending it is `aria-disabled` (not `disabled`, so focus stays) and
  dims with `aria-disabled:opacity-50`. The Button component could keep focus with Base UI's
  `focusableWhenDisabled`, but then it is not `:disabled`, so its `disabled:opacity-50` never
  applies, and the `shadcn/no-restyle` lint rule rejects any dimming class (`aria-disabled:` or
  `data-disabled:`) passed to `<Button>`.
- **CTA band** (`src/components/common/cta-band.astro`): the cobalt closing band with `id`,
  `heading`, `body`, `href` and `action` props; every page ends with one.
- **Class merging:** import `cn` from `@/lib/utils`, never from the `cn` package. It registers the
  custom `@theme` tokens (font sizes such as `text-control`, `shadow-surface`, `tracking-display`,
  `perspective-mark`); the bare package reads them as colours and drops the real colour next to
  them. Add new tokens to its lists (a unit test compares them with `global.css`). Links styled as
  buttons use `cn(buttonVariants({ … }), layoutClasses)` so conflicting base classes resolve.
- **Buttons** (`src/components/ui/button.tsx`; add variants and sizes, never change existing ones):
  - `variant="primary"`: cobalt fill, hover on `primary-hover`, `active` scale .97 (none under
    reduced motion). Use it for site CTAs instead of shadcn's `default`. Inside
    `data-surface="stage"` its focus ring and border switch to `stage-accent`, since the cobalt
    ring is invisible on a dark band.
  - `size="cta"`: 40px tall, 18px inline padding, `text-control`, `rounded-md` (header CTA).
  - `size="touch"`: the same at 44px, for primary controls in page content.
  - `size="icon-cta"`: 40px square icon button that lines up with the CTA (theme toggle).
  - `variant="stage"`: `stage-button` fill and `stage-foreground` text for dark stage bands,
    focus ring on `stage-accent`.
  - `variant="on-accent"`: white fill with deep cobalt text (`on-primary`,
    `on-primary-foreground`, hover `on-primary-hover`) for the cobalt CTA band; white focus ring.
  - `variant="line"`: transparent with an `input` border, `border-strong` on hover.
  - `variant="link-arrow"` / `variant="link-arrow-stage"` with `size="inline"`: a text link in
    `accent-text` (or `stage-accent` on a band), weight 500, no padding. Put the trailing arrow in
    `<span data-arrow aria-hidden="true">→</span>`; it slides 3px on hover (fine pointers only,
    never under reduced motion).
  - `size="inline"`: no height or padding, 24px minimum target, `text-control`.
  - Every press-able variant above scales to .97 on `active`, except under reduced motion.

## Motion

### Language

Motion is calm and structural: headlines rise out of masks, sections arrive once, dark stages
tuck away and cobalt bands open as you scroll. It explains hierarchy and never blocks reading or
input. GSAP (with ScrollTrigger) animates, Lenis smooths wheel scrolling on GSAP's ticker, and
Astro's `<ClientRouter />` handles page transitions.

- Animate only `transform`, `opacity`, `clip-path` and `border-radius`, on wrapper elements.
  Containers scale whole; they are never cropped.
- Entrances use `power4.out` (lines) and `power3.out` (lists); scroll-scrubbed motion uses
  `ease: 'none'`, because the scrollbar is the clock. Small UI transitions stay on the CSS
  `ease-out` token at 150–200ms.
- Hover motion runs only where hovering exists: Tailwind's `hover:` variant already applies only
  under `(hover: hover)`, so CSS hover effects need nothing more. Add `canHover()` to
  `src/lib/motion/core.ts` the first time a GSAP hover effect needs it.

### Tokens

| Motion                       | Values                                                                |
| ---------------------------- | --------------------------------------------------------------------- |
| Entrance lines               | `yPercent: 110 → 0`, 0.9s, stagger 0.08, `power4.out`                 |
| Entrance lede                | `y: 14, opacity: 0 → rest`, 0.6s, overlaps the lines by 0.6s          |
| Section heading reveal       | `yPercent: 105 → 0`, 0.8s, stagger 0.08, `power4.out`, at `top 90%`¹  |
| List rise                    | `y: 28 → 0`, 0.7s, stagger 0.08, `power3.out`, at `top 85%`¹          |
| Stage tuck (scrubbed)        | `scale 1 → 0.94`, corners `0 → 28px`, origin bottom                   |
| Band open (scrubbed)         | `scale 0.9 → 1`, corners `28px → 0`, origin top, ends at 35% from top |
| `data-speed` parallax        | `y: ±speed × 220px`, only at ≥60rem                                   |
| `data-parallax` / `-media`   | `yPercent: ±8` / `±2.5`                                               |
| Lenis                        | `{ lerp: 0.14, smoothWheel: true }`                                   |
| Pending guard safety timeout | 1.5s                                                                  |

¹ Clamped to just before the end of the page, so a reveal in the last screen still plays.

### Data-attribute API

Markup opts in with attributes; `PageMotion` (in the base layout) finds them on every page.

| Attribute                       | On                                     | Effect                                        |
| ------------------------------- | -------------------------------------- | --------------------------------------------- |
| `data-motion="enter"`           | A page headline                        | Its mask lines rise on page load              |
| `data-motion="hero"`            | The home hero headline                 | Same entrance as `enter`                      |
| `data-motion-lede`              | The lede under an entrance headline    | Fades up after the lines                      |
| `data-mask` + `data-mask-inner` | Each headline line and its inner span  | The clip and the moving line (see below)      |
| `data-motion="reveal"`          | A section heading with mask lines      | Lines rise once when it scrolls into view     |
| `data-motion="rise"`            | A list                                 | Its children rise once, in turn               |
| `data-speed="0.12"`             | An element (trigger: its parent)       | Scrubbed vertical parallax, wide screens only |
| `data-parallax`                 | An image layer (trigger: its parent)   | Scrubbed `yPercent` parallax                  |
| `data-parallax-media`           | Media inside a card box, scaled 1.06   | Subtle scrubbed parallax inside the box       |
| `data-scroll="tuck"`            | The home stage wrapper                 | Shrinks and rounds while it scrolls away      |
| `data-stage-light`              | Glow layer inside the tucked stage     | Drifts up-left and dims with the tuck         |
| `data-mark-turn`                | 3D mark wrapper inside the stage       | Turns `rotationY: 48` with the tuck           |
| `data-scroll="open"`            | Cobalt CTA bands, case screenshot band | Opens from a rounded card to full bleed       |

Work and case hooks, driven by view modules through `mountMotion`:

| Attribute                | On                                 | Effect                                                         |
| ------------------------ | ---------------------------------- | -------------------------------------------------------------- |
| `data-deck`              | The work hero deck (`aria-hidden`) | `initWorkDeck` root                                            |
| `data-deck-card="1"…"3"` | Each card's outer wrapper          | Rests in the CSS fan; fans out scrubbed as the hero leaves     |
| `data-deck-enter`        | Each card's inner wrapper          | Deals in on load; hidden by the pending guard                  |
| `data-chapters`          | The case chapters nav              | `initCaseChapters` root (runs under reduced motion too)        |
| `data-chapter-link`      | Each chapter link                  | `aria-current="true"` on the chapter being read; click scrolls |
| `data-chapter`           | Each chapter `<section id="ch-n">` | Observed with `rootMargin: 0px 0px -60% 0px`                   |

The chapter being read is the last one, in document order, that intersects the top 40% of the
viewport: the chapter whose heading most recently crossed that line. A click scrolls through Lenis
when it runs (instantly otherwise), focuses the section and updates the hash.

Home-only hooks, driven by view modules rather than `PageMotion`:

| Attribute                 | On                                   | Effect                                                        |
| ------------------------- | ------------------------------------ | ------------------------------------------------------------- |
| `data-stage-glow`         | Inner glow inside `data-stage-light` | Swells in once (`opacity 0, scale .7`, 1.4s) — `initHeroMark` |
| `data-hero-mark`          | The 3D mark's `<figure>`             | Fades in once (1.1s); hidden by the pending guard             |
| `data-mark-intro`         | Wrapper inside `data-mark-turn`      | Turns in from `(12deg, -52deg)` to rest (1.1s)                |
| `data-layer="0"`…`"6"`    | The seven layers of each mark bar    | Depth (`-3px` each) and paint, from `global.css`              |
| `data-how`                | The home how band                    | `initHomeHow` root; gets `data-live` while motion runs        |
| `data-how-step`           | Each step `<li>`                     | Gets `data-active` when it crosses 62% of the viewport        |
| `data-how-number(-track)` | The big 01–04 number and its track   | Shown only at `split` with `data-live`; slides to the step    |
| `data-how-rail-fill`      | The rail's fill                      | `scaleY 0 → 1` scrubbed across the list                       |

How I work hooks, driven by `initPhases` (`src/lib/motion/phases.ts`) through `mountMotion`:

| Attribute               | On                   | Effect                                                                                        |
| ----------------------- | -------------------- | --------------------------------------------------------------------------------------------- |
| `data-phases`           | The phases container | `initPhases` root; gets `data-live` once built, which turns on the dot and number transitions |
| `data-phase`            | Each phase `<li>`    | Rendered with `data-active`; with motion, active only while it crosses 60%                    |
| `data-phases-list`      | The `<ol>`           | Trigger of the rail fill                                                                      |
| `data-phases-rail-fill` | The rail's fill      | `scaleY 0 → 1` scrubbed `top 60%` → `bottom 60%`                                              |

About timeline hooks, driven by `initTimeline` (`src/lib/motion/timeline.ts`) through `mountMotion`:

| Attribute            | On                     | Effect                                                                               |
| -------------------- | ---------------------- | ------------------------------------------------------------------------------------ |
| `data-timeline`      | The timeline container | `initTimeline` root; gets `data-live` once built, which turns on the dot transitions |
| `data-timeline-item` | Each stage `<li>`      | Rendered with `data-active`; with motion, active once past `top 65%`                 |
| `data-timeline-list` | The `<ol>`             | Trigger of the line fill                                                             |
| `data-timeline-fill` | The line's fill        | `scaleY 0 → 1` scrubbed `top 65%` → `bottom 65%`                                     |

An active stage fills its dot with `stage-accent`; it clears again when scrolled back above the
line. Without motion every stage stays active and the line is full.

An active phase fills its dot with `primary` and strokes its number in `accent-text`. Without
motion (no JavaScript or reduced motion) every phase stays active and the rail is full.

The intro animates the inner wrappers (`data-stage-glow`, `data-mark-intro`) while the tuck
animates the outer ones (`data-stage-light`, `data-mark-turn`), so the two never write the same
properties. Opacity is never set on a `preserve-3d` element, which would flatten the mark.

A headline line is
`<span data-mask class="mask-line"><span data-mask-inner class="block">…</span></span>`.
`mask-line` is the one motion utility in `global.css`: it clips the line and keeps descenders
inside the clip without changing the line box.

### Lifecycle

- Helpers live in `src/lib/motion/` (`initEnter`, `initReveal`, `initParallax`,
  `initScrollShape`), each taking a root and returning a teardown that reverts its tweens and kills
  its ScrollTriggers (`withScrollTrigger` wraps them in a GSAP context).
- `src/components/common/page-motion.astro` builds them on `astro:page-load`, reverts them on
  `astro:before-swap`, and rebuilds when `prefers-reduced-motion` changes.
- `src/components/common/smooth-scroll.astro` starts Lenis on `astro:page-load` (then refreshes
  ScrollTrigger), destroys it on `astro:before-swap`, and syncs the scroll offset on
  `astro:after-swap`. It renders after `PageMotion` so its refresh measures built triggers.
- Page-specific motion (the work deck, the How I work steps, timelines) follows the same pattern:
  an Astro `<script>` calls `mountMotion(init…)` (`src/lib/motion/lifecycle.ts`) with a typed
  `init…()` from `src/lib/motion/`. `mountMotion` builds on `astro:page-load`, reverts on
  `astro:before-swap` and rebuilds on a reduced-motion change; `init` returns a no-op when its
  hooks are not on the page. The home uses it for `initHeroMark` and `initHomeHow`.

### Hidden-before-animate guard

An inline head script sets `data-motion-pending` on `<html>` only when scripting runs and motion
is allowed (also on the incoming document of each ClientRouter navigation). While it is set,
`global.css` hides `[data-motion="enter"]`, `[data-motion="hero"]` and `[data-motion-lede]`.
`PageMotion` removes it right after building the entrance, and a 1.5s timeout removes it if the
motion bundle never runs. Without JavaScript the attribute is never set.

### Reduced-motion contract

`prefers-reduced-motion: reduce` means no Lenis, no GSAP timelines, no scrubs and no pending guard.
The default DOM and CSS are the final state, so everything is visible and in place. Switching the
preference while a page is open reverts every tween (or builds them) without a reload. Astro's
ClientRouter skips its transition animations under reduced motion.

## Lint Enforcement

The `lint` script enforces these rules with `@shadcn/lint`, and each error points back to this file:

- `shadcn/no-restyle`: do not restyle a component through `className`. Layout classes such as `mt-4` and `w-full` are allowed; use a variant or size for anything else.
- `shadcn/no-raw-colors`: use semantic tokens instead of raw palette colors such as `bg-pink-500`.
- `shadcn/no-arbitrary-values`: stay on the theme scale instead of arbitrary values such as `p-[13px]`; arbitrary layout values are allowed.
- `shadcn/no-inline-styles`: do not use inline styles or `<style>` elements in components.
- `shadcn/require-static-classes`: keep component classes readable by the linter; do not interpolate them, as in `bg-${color}`.
- `shadcn/no-unknown-classes`: only use classes Tailwind can generate.

Fix a violation with a token, variant, or size from the design system, and add one to the component only when the design calls for it. Do not disable the rules.
