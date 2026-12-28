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
  with shadcn `cva` variants. No custom or BEM classes, no inline `style=""`, no raw palette
  colours, no arbitrary values outside the theme scale.
- **What Tailwind cannot express** (positioned gradients, `@keyframes`, view-transition
  pseudo-elements, `animation-timeline`, complex masks) goes into CSS inside `@layer components`,
  selected by a **data attribute**, never by a new class name. When a single `.astro` component
  needs CSS, it goes in that component's scoped `<style>` block (e.g.
  `src/components/common/stage-glow.astro`), so Astro bundles it only where the component is used;
  a separate `.css` file is only for React components; `src/styles/global.css` holds only the theme
  and rules that apply to every page. Tailwind 4 covers 3D (`transform-3d`, `perspective-*`, `rotate-x-*`, `translate-z-*`),
  gradients (`bg-linear-*`, `bg-radial`) and filters, so check for a utility first.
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
  it. The only exceptions are the blocking `is:inline` head bootstraps that must run before first
  paint: the theme in `src/components/common/theme-script.astro` and the motion hold in
  `src/components/common/motion-script.astro`. Keep them minimal.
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
with `border-border` or spacing (the home how band uses `border-y border-border`). The sketch's navy
dark-theme band (`#070e28`) is not reproduced; if the owner wants it back, it is the one token worth
adding (`--stage`).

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
| breakpoints `56rem` (cards two-up), `60rem` (two-column split) | `md` (48rem), `lg` (64rem)                                                                     |
| how band h2 `clamp(2rem…3.25rem)`, −0.035em                    | `text-3xl md:text-4xl lg:text-5xl leading-none tracking-tight`                                 |
| how step h3 `clamp(1.5rem…2.125rem)`, case card title 1.25rem  | `text-2xl lg:text-3xl leading-tight`, `text-xl leading-snug` (both `tracking-tight`)           |
| step body `1.0625rem`/1.6, card summary `0.9375rem`            | `text-lg leading-relaxed`, `text-sm`                                                           |
| how band number `clamp(5rem, 9vw, 8.5rem)`                     | `text-8xl leading-none tracking-tighter`                                                       |
| decorative `//` `clamp(14rem…32rem)` / `clamp(10rem…20rem)`    | `text-9xl` scaled up (`scale-175 md:scale-250 lg:scale-300`, CTA `scale-125…250`)              |
| 3D mark faces `#c5d5ff→#4461be`, sides `#293f8f`, back         | `from-foreground to-primary`, `bg-primary brightness-50`, `bg-primary-foreground` (dark scope) |
| 3D mark perspective `900px`                                    | `perspective-midrange` (800px)                                                                 |
| `stage-glow`, `stage-success`                                  | `primary` at 50% in `stage-glow.astro`, `success` with `ring-success/20`                       |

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
  The header stays on one line at every width: below `sm` and between `md` and `lg` the CTA shows
  only its first word (`chrome.startCtaShort`, "Empezar"/"Start") while its accessible name stays
  the full label, and below `sm` the gaps and the CTA padding tighten. Under 360px
  (`max-[22.5rem]:`, the one arbitrary breakpoint, used only here) the CTA is dropped, since the
  page's own CTAs remain.
  The footer has the year, GitHub, LinkedIn/CV when configured in `src/config/site.ts`, and "Cesco".
- **Buttons** (`src/components/ui/button.tsx`, vendored shadcn): use the shadcn variants as they
  are (`default` is the cobalt CTA). The only additions are two sizes, justified by the 44px target
  for primary controls:
  - `size="touch"`: 44px tall, 16px inline padding, 2px focus outline (header CTA, primary
    controls in content).
  - `size="icon-touch"`: 44px square icon button (theme toggle).
  - Anything else is an existing variant and size plus layout classes. Add a `cva` variant only
    when that cannot express the design.
  - On a dark band (`class="dark"`) the variants re-resolve: `default` is the light cobalt CTA,
    `secondary` the quiet dark button, and their focus ring is the band's `ring`. No stage
    variants are needed.
  - On the cobalt CTA band the action is `secondary` (near-white in light, dark in dark: both read
    against the band). The band sets `[--ring:var(--primary-foreground)]`, so the `touch` focus
    outline is white (light) or navy (dark) instead of a cobalt that would vanish on the cobalt.
  - Text links with an arrow (`Ver todo el trabajo →`) are `variant="link"` with `px-0` merged by
    `cn()` (so the text lines up with the column). The arrow is
    `<span aria-hidden="true" class="transition-transform duration-150 ease-out group-hover/button:translate-x-0.75 motion-reduce:group-hover/button:translate-x-0">→</span>`:
    it nudges 3px on hover (Tailwind's `hover:` only matches hover-capable pointers) and never
    under reduced motion.
  - Not added, and why: the sketch's `stage` button is `secondary` inside the dark band, `line` is
    `outline`, `on-accent` is `secondary` on the cobalt band with the rescoped ring, `link-arrow`
    and `link-arrow-stage` are `link` plus the arrow above, the `inline` size is the default size
    with `px-0`, and the press scale is shadcn's own `active` translate.
- **Home hero** (`src/features/home/components/home-hero.astro`): a `class="dark"` stage with the
  availability eyebrow, the three-line display h1 (last line `text-primary`), the lede, the CTAs
  and the 3D mark (`hero-mark.astro`: two bars of seven slanted layers 3px apart, built from
  Tailwind 3D utilities). Its glow and 64px grid are positioned gradients with a mask, so they live
  in `src/components/common/stage-glow.astro` (`<StageGlow />`) and its scoped `<style>`.
- **How band** (`how-band.astro`): a `class="dark"` section with a sticky aside (eyebrow, h2, the
  big step number at `lg`, the link) and four steps on a rail. Without motion every step reads at
  full strength and the number stays hidden.
- **Case card** (`src/components/common/case-card.astro`): media box, title (a stretched link, so
  the whole card is clickable while the name stays the title), mono stack line, labels with an
  accent dot ("Proyecto propio", "En desarrollo") and a summary. Media goes in the `media` slot;
  without it a neutral `bg-muted` box shows the project name. `featured` widens the media to 16/6
  (16/10 below `md`). Hover lifts the media 3px, zooms it to 1.03 and shows a "Ver caso →" pill
  (also on keyboard focus); no transforms under reduced motion. Its `transitionName`
  (`case-media-<slug>`) is shared with the case screenshot, so the media morphs into it on
  navigation (see View transitions).
- **Work and case pages** (`src/features/work/components`): the work hero with the deck fan
  (`work-deck.astro`), the grid of every project, and the case page (breadcrumb, hero with the
  facts `dl`, the `class="dark"` screenshot band, chapters with a sticky nav at `lg`, and the
  `class="dark"` next-case band, or the CTA band when there is no other case).
- **Project screenshots** (`project-media.astro`) follow the site theme through `coverDark` and
  `srcDark`. They key off `<html>` (`[html.dark_&]:`), not `dark:`, so inside a dark band they still
  show the capture of the theme the visitor chose.
- **Case MDX components** (`src/features/work/components/mdx`), passed to `<Content components>`,
  so case MDX uses them without imports: `<Chapter n={1} title="…" draft>` (anchor `#ch-<n>`; the
  nav is read from these tags), `<Decisions items>`, `<CodeExcerpt label code>` (focusable, scrolls;
  comments `muted-foreground`, keywords `primary`), `<Compare items>`, `<Metrics label items caption>`,
  `<Gallery shots label>` and `<DraftNote />`, an inverted (`bg-foreground text-background`) badge
  rendered only by the dev server; `astro build` warns with every case section listed in a
  project's `draft` frontmatter instead.
- **How I work page** (`src/features/how-i-work/components`): the page hero, the phases (rail,
  dots and outlined numbers with `data-speed` parallax, a "You get:" note each), the `class="dark"`
  promises band, the FAQ and the CTA band. The outlined number's text stroke has no Tailwind
  utility, so its stroke width and transparent fill live in the scoped `<style>` of
  `phases.astro`; its colour is Tailwind (`text-border`, `text-primary` when active). The promises band shows
  `<DraftNote />` while `expect` is listed in `howDrafts`
  (`src/features/how-i-work/server/drafts.ts`); `astro build` warns once instead.
- **About page** (`src/features/about/components`): hero with a `class="dark"` portrait
  (`siteConfig.photo`, `data-portrait`), bio, `class="dark"` timeline band (`data-timeline`), stack
  chips, the "Outside of code" card linking to Checkpoint, and the CTA band. The portrait glow is
  two positioned gradients with no utility, so it lives in the scoped `<style>` of
  `about-hero.astro`. The bio opens with shadcn's `Separator`, rendered static. The bio and timeline show `<DraftNote />` while listed in `aboutDrafts`
  (`src/features/about/server/drafts.ts`); `astro build` warns once instead.
- **Accordion** (`src/components/ui/accordion.tsx`, vendored shadcn): the FAQ is a `client:idle`
  island (`faq-list.tsx`) because Base UI owns the disclosure state and keyboard. `hiddenUntilFound`
  keeps closed answers in the document as `hidden="until-found"`, so find-in-page opens them. The
  one addition is `size="lg"` on `AccordionTrigger` and `AccordionContent`: the default trigger is
  under the 44px target and `shadcn/no-restyle` forbids sizing it from `className`. It also gives
  the trigger the `touch` button's 2px focus outline and turns the height animation off under
  reduced motion; the default size is unchanged.
- **Start wizard** (`src/features/start/components`): a `client:only` React island on `/empezar/`
  and `/en/start/` (the header drops its CTA there), because it holds real form state.
  `useStartFormController` (`src/features/start/hooks`) owns React Hook Form, the step, the
  `cesco-start-draft` localStorage draft and the submit to `actions.start.submit`; the `Wizard`
  compound (`Root`, `Progress`, `Form`, `Viewport`, `Step`, `Heading`, `Nav`, `Summary`,
  `SummaryItem`, `Done`) only renders it. Steps use the shadcn Field family as installed, with
  radio and checkbox choice cards. Back and Retry are `outline`, Continue/Send `default`, "Editar"
  and "Descartar borrador" `link` (with the size's padding: `no-restyle` refuses `px-0` on
  `<Button>`); all `size="touch"`. The viewport's height follows the
  step in 320ms `ease-out` (none under reduced motion); a height-only transition has no utility
  (`shadcn/no-arbitrary-values` rejects `transition-[height]` in TSX), so it lives in
  `wizard/wizard.css`, imported only by `wizard.tsx`. Hooks:
  `data-wizard-step`, `data-wizard-viewport`, `data-wizard-summary`, `data-wizard-done`,
  `data-start-form`, `data-start-error` and `data-turnstile`.
- **CTA band** (`src/components/common/cta-band.astro`): the cobalt closing band with `id`,
  `heading`, `body`, `href` and `action` props; every page ends with one.

## Motion

Motion is calm and structural: headlines rise out of masks, sections arrive once, dark stages tuck
away and cobalt bands open as you scroll. It never blocks reading or input. GSAP (with
ScrollTrigger) animates, Lenis smooths wheel scrolling on GSAP's ticker, and Astro's
`<ClientRouter />` handles page transitions.

- Animate only `transform`, `opacity`, `clip-path` and `border-radius`. Containers scale whole;
  they are never cropped.
- Entrances ease out and stay under a second; scrubbed motion uses `ease: 'none'`, because the
  scrollbar is the clock. CSS UI transitions use the `ease-out` token at 150–200ms. Exact values
  live in the helpers and their unit tests.
- Hover motion runs only on a fine pointer (add `canHover()` to `src/lib/motion/core.ts` with the
  first hover effect).

### Data-attribute API

Markup opts in with attributes; the helpers in `src/lib/motion/` find them on every page.

| Attribute                                                      | Effect                                                                         |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `data-motion="enter"` / `"hero"`                               | Headline lines (`data-mask-inner`) rise on page load                           |
| `data-motion-lede`                                             | The lede under an entrance headline fades up after it                          |
| `data-motion="reveal"`                                         | A section heading's lines rise once when it scrolls into view                  |
| `data-motion="rise"`                                           | A list's children rise once, in turn                                           |
| `data-speed="0.12"`                                            | Scrubbed parallax scaled by the speed (trigger: parent), wide screens only     |
| `data-parallax` / `data-parallax-media`                        | Scrubbed parallax of an image layer / subtler, of media in a box               |
| `data-scroll="tuck"` (+ `data-stage-light`, `data-mark-turn`)  | The home stage shrinks and rounds as it scrolls away                           |
| `data-scroll="open"`                                           | A band opens from a rounded card to full bleed                                 |
| `data-stage-glow`                                              | The home glow swells in once                                                   |
| `data-hero-mark` (+ `data-mark-intro`)                         | The 3D mark fades in and turns into its resting pose                           |
| `data-how` (+ `data-how-step`, `data-how-number-track`)        | How band: gets `data-live`; the step at the active line gets `data-active`     |
| `data-how-rail-fill`                                           | The how band rail fills with the scroll                                        |
| `data-deck` (+ `data-deck-card`, `data-deck-enter`)            | Work deck: inner wrappers deal in on load, outer ones fan out scrubbed         |
| `data-chapters` (+ `data-chapter-link`)                        | Case nav: `aria-current="true"` on the chapter being read; click scrolls       |
| `data-phases` (+ `data-phase`, `data-phases-list`)             | Phases: gets `data-live`; the phase at the active line gets `data-active`      |
| `data-phases-rail-fill`                                        | The How I work rail fills with the scroll                                      |
| `data-timeline` (+ `data-timeline-item`, `data-timeline-list`) | About timeline: gets `data-live`; items past the active line get `data-active` |
| `data-timeline-fill`                                           | The About timeline line fills with the scroll                                  |

A headline line is a Tailwind mask around the moving span:
`<span class="block overflow-hidden pb-2 -mb-2"><span data-mask-inner class="block">…</span></span>`.
The padding and matching negative margin keep descenders inside the clip without changing the
line box.

### Lifecycle

- Each helper (`initEnter`, `initReveal`, `initParallax`, `initScrollShape`, and the home's
  `initHeroMark` and `initHomeHow`, the work deck's `initWorkDeck`, the case's `initCaseChapters`,
  How I work's `initPhases` and About's `initTimeline`, both built on `initRail` in `rail.ts`)
  takes a root and returns a teardown that reverts its tweens and kills its ScrollTriggers.
  `buildPageMotion()` in `src/lib/motion/page-motion.ts` runs them all.
- `mountSiteMotion()` in `src/lib/motion/site-motion.ts`, called from
  `src/components/common/site-motion.astro`, builds them and then starts Lenis on
  `astro:page-load`, reverts both on `astro:before-swap`, syncs the scroll offset on
  `astro:after-swap`, and rebuilds when `prefers-reduced-motion` changes.
- `<html>` carries `data-smooth-scroll` while Lenis runs (a state hook for tests and styles).
- Page-specific motion that finds its own data-attribute hooks and is a no-op without them is added
  to `initializers` in `page-motion.ts` (the home mark and how band, the work deck, the case
  chapters nav, the How I work phases and the About timeline are), so it shares this lifecycle
  and is built before the pending guard is released; the components need no `<script>`.
  By design these helpers ship on every page (a few kB in the site-motion bundle) in exchange for
  one lifecycle; they find no hooks elsewhere and return at once. A component `<script>`
  (importing a typed function from `src/lib/motion/` and calling it) is only for motion that
  needs a separate bundle.
- Component scripts are verified by e2e against the production build: every behaviour that
  depends on a module script has a Playwright test that fails if the script is missing. Check
  them with `pnpm run build && pnpm exec astro preview`, never only with `astro dev`.
- The intro animates the inner wrappers (`data-stage-glow`, `data-mark-intro`) while the tuck
  animates the outer ones (`data-stage-light`, `data-mark-turn`), so the two never write the same
  properties. Opacity is never set on a `transform-3d` element, which would flatten the mark.

### Hidden-before-animate guard

`motion-script.astro` sets `data-motion-pending` on `<html>` before the first paint, only when
scripting runs and motion is allowed; `site-motion.ts` sets it on the incoming page of each
ClientRouter navigation. While it is set, `global.css` hides entrance targets
(`[data-motion="enter"]`, `[data-motion="hero"]`, `[data-motion-lede]`) so they never flash in
place before animating. Page motion removes it once built and cancels the bootstrap's safety
timeout, which otherwise removes it if the motion bundle never runs. This rule stays in
`global.css` because it keys off `<html>` and applies to every page. A view-specific target joins
the hold in its own markup with `in-data-motion-pending:invisible` (the home's `[data-hero-mark]`
and `[data-stage-glow]`, the work deck's `[data-deck-enter]`, the How I work phase dots, numbers
and rail fill), not with a new CSS rule. Without JavaScript the attribute is never set.

### Case chapters

The nav marks the last chapter crossing the top 40% of the viewport, also under reduced motion.

### View transitions

Every navigation crossfades the page in 260ms. A case card's media and the case screenshot share a
`transition:name` and carry `[view-transition-class:case-media]` in their markup; that class slows
the morph to 520ms with `ease-out`. Only the `::view-transition-*` pseudo rules sit in `global.css`,
because those pseudo-elements belong to the document, not to a component.

### Reduced motion

`prefers-reduced-motion: reduce` means no Lenis, no GSAP timelines, no scrubs and no pending guard:
the default DOM and CSS are the final state. Switching the preference on an open page reverts (or
builds) every tween without a reload. ClientRouter skips its transition animations too.

## Lint Enforcement

The `lint` script enforces these rules with `@shadcn/lint`, and each error points back to this file:

- `shadcn/no-restyle`: do not restyle a component through `className`. Layout classes such as `mt-4` and `w-full` are allowed; use a variant or size for anything else.
- `shadcn/no-raw-colors`: use semantic tokens instead of raw palette colors such as `bg-pink-500`.
- `shadcn/no-arbitrary-values`: stay on the theme scale instead of arbitrary values such as `p-[13px]`; arbitrary layout values are allowed.
- `shadcn/no-inline-styles`: do not use inline styles or `<style>` elements in components.
- `shadcn/require-static-classes`: keep component classes readable by the linter; do not interpolate them, as in `bg-${color}`.
- `shadcn/no-unknown-classes`: only use classes Tailwind can generate.

Fix a violation with a token, variant, or size from the design system, and add one to the component only when the design calls for it. Do not disable the rules.
