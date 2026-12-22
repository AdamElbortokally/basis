# Basis design system — reference

A working reference for the tokens and shared patterns the site actually uses (audited 20 Nov 2026 from the code,
not from intent). Use it before adding CSS: reach for a token or an existing pattern first, and add a new value only
when nothing fits. Direction (CLAUDE.md): premium, editorial, clean and fast; IBM Plex; paper and deep green;
never the generic SaaS-dashboard look.

## Where styles live, and the cascade

`scripts/build-css.mjs` concatenates one stylesheet per language, in this order (later wins at equal specificity):

1. `app/reference.css`: Adam's original design. **Untouched**: never edit; restate a rule later instead.
2. `app/globals.css`: extensions (page patterns, components).
3. `app/themes.css`: theme tokens, then the design-language layer (labels, cards, badges, sticky strip, side menu,
   home threshold, tour theme overrides).
4. `app/score-visuals.css`: fingerprint chart, evidence bars, compare bars.
5. `app/matcher.css` (Find my phone) and `app/pages.css` (phone, library, compare and other pages).
6. `app/rtl.css` (Arabic build only).

So a rule in `pages.css` beats the same selector in `globals.css` or `themes.css`. Edit the **last** place a property is
declared, or you will be overridden. Generated files (`app/styles*.generated.css`) are git-ignored; never edit them.
`scripts/check-css.mjs` fails the build if theme and reference rules ever end up in different files.

Gotchas:
- `.light` is a **panel context** class (the matcher on a light background, `components/Matcher.tsx`), not the Paper
  theme. Themes are `html[data-theme="light|dark|navy"]`. Nothing passes `light` today.
- Inside the home tour, `.cine` (`components/cine/cine.css`) **reuses token names with inverted meaning**: `--ink` is
  the stage background and `--paper` the text colour. Never use site tokens inside `.cine` or tour tokens outside it.
- A container rule such as `.value-grid p{font-size:15px}` (globals.css) beats a single-class pattern such as
  `.detail-label` or `.value-big`. Shared label rules are written so they hold inside such containers (see below).

## Colour roles (per theme)

Defined in `app/themes.css` (Paper base values come from `reference.css` and the `:root` block of `globals.css`).

| Role | Token | Paper | Dark | Navy |
|---|---|---|---|---|
| Page | `--paper` | #f5f3ed | #121411 | #0d1828 |
| Raised surface (cards, inputs) | `--white` | #fff | #1a1d19 | #132238 |
| Quiet surface (answer boxes, panels) | `--surface-2` | #eef0e7 | #1c201b | #102038 |
| Panel / code background | `--panel` | #e8e9e1 | #23271f | #1a2c46 |
| Text | `--ink` | #20241f | #ebe8df | #e7ecf3 |
| Secondary text | `--body2` | #4d514b | #c6c8c0 | #c4cedc |
| Muted text (notes, meta) | `--muted` | #656960 | #a3a79c | #a0aec2 |
| Accent text, lines, fills | `--green` | #184b3a | #8fc9a8 | #9ccbf0 |
| Text on an accent fill | `--on-accent` | #fff | #0f2219 | #0b1a2c |
| Accent hover fill | `--accent-hover` | #0f3a2c | #aadcbf | #bcdcf6 |
| Deep band (matcher) | `--brand` | #184b3a | #143f30 | #17385f |
| Warnings, limits, pending | `--warn` | #714135 | #eba896 | #f2ad97 |
| The "answer" accent (winners, best picks, key numbers) | `--amber` | #9a5200 | #f2b36b | #f4b872 |
| Amber for fills (put `--on-amber` on it) | `--amber-fill` | #f2b36b | #f2b36b | #f4b872 |
| Hairline / divider | `--line` | #d9d9d0 | #2f332d | #24374f |
| Stronger divider | `--line-strong` | #cbd0c6 | #3d433b | #35496a |
| Edge of raised surfaces | `--hairline` | mix of line + ink | mix of line + white | same as Dark |
| Interactive outline (pills, chips) | `--chip-line` | #b9bfb3 | #4a5148 | #435a7c |
| Link underline | `--underline` | #91aa9d | #4f7a63 | #4f7aa6 |
| Keyboard focus ring | `--focus` | **#4f7a63** (was #9cb6a3, 1.96:1 on paper) | #5f8f75 | #5d8bb8 |
| Tint (highlight a row) | `--tint` | #e2e7d6 | #24301f | #1c3350 |
| Evidence tones | `--claim`, `--analysis`, `--measured-dot` | see themes.css | | |
| Tooltip | `--tip-bg`, `--tip-ink`, `--tip-accent` | ink bg | light bg | light bg |
| On the deep band | `--m-ink`, `--m-text`, `--m-soft`, `--m-line`, `--m-accent`, `--m-track`, `--m-warn`, `--input-on-brand` | | | |

Contrast (WCAG, measured): `--green`, `--ink`, `--body2`, `--warn`, `--amber` and `--muted` are AA text on `--paper`,
`--white` and `--surface-2` in all three themes (lowest: `--muted` on `--surface-2` in Paper, 4.88:1). `--focus` is at
least 4:1 against every surface in every theme. `--line`/`--hairline` are decorative (≈1.3–1.5:1); never let a line be
the only thing that shows a control or state.

Two ambers exist on purpose: `--amber`/`--amber-fill` (themes.css) and `--sv-amber`/`--sv-amber-fill`
(score-visuals.css: #8a5200 / #b8700f in Paper, so a compare-bar fill on paper keeps contrast). Don't merge them
without a contrast check. Theme swatches (`.swatch-*` in themes.css) use literal colours on purpose: each shows its
own theme.

## Type

Faces: `--serif` IBM Plex Serif (headlines, figures, ledes), `--sans` IBM Plex Sans (everything else), `--mono`
IBM Plex Mono (`components/site-fonts.ts`; data labels only). Arabic swaps in IBM Plex Sans Arabic and Noto Naskh
Arabic (`app/(ar)/layout.tsx`), `--mono` falls back to `--sans`, and `rtl.css` removes letter-spacing everywhere. The
home tour uses the same faces (`--f-display` = the layout's serif, `--f-body` = its sans, `--f-mono` = Plex Mono then
the sans for Arabic; `components/cine/cine.css`), with its own sizes and weights.

The scale in use is fragmented (44 distinct px sizes across the stylesheets). Use these steps for new work:

| Step | Size | Use |
|---|---|---|
| `--fs-label` | 11px | data labels (sentence case, no tracking) |
| `--fs-fine` | 12px | fine print, notes under figures |
| `--fs-small` | 14px | secondary text, controls, menus, kickers |
| `--fs-body` | 16px | body; inputs never below 16px (iOS zooms) |
| lede | 18–22px serif | `.verdict`, `.lead`, `.page-head .lede` |
| h3 | 20–22px serif 500 | card and block titles |
| h2 | clamp(26px, 2.5vw, 34px) serif 500, −.035em | section heads (themes.css) |
| h1 | clamp(36px, 4.6vw, 66px) serif 500, −.04em | page heads (themes.css) |

Headline letter-spacing is negative em on serif (−.02 to −.04em); labels 0; Arabic always 0.

### Labels: when mono, when not

- **No capitals or tracking on labels.** Plex Sans, sentence case, `--fs-label`, for text that labels data (evidence
  badges and figures may stay in `--mono`): `.detail-label`, `.result-label`,
  `.score>span`, score units, `dt`s in figure lists, `.spec-group td`, `.badge`, `.meter`, `.device-label`,
  `.score-history-h`, `.q .winner`, chain-step names (`.hero-chain b`, `.cq ol li b`), the phone brand (`.hero .brand`).
- **Section kickers** (`.eyebrow`, `.section-kicker`, `.kicker`) are not data: they are a quiet sentence-case line in
  Plex Sans 600, `--fs-small`, `--green` (themes.css, "Labels"). Author them in sentence case; CSS no longer
  uppercases them. The home page has no section numbers.
- **Sentences are never mono.** Meta lines and notes (`.hero .meta`, `.updated`, `.count`) are Plex Sans with
  tabular figures.
- Form labels (`.filters label`, `.compare-picker label`) are sans sentence case, 13px 600.

## Spacing, radii, depth, motion

- Spacing: `--space-1…9` = 4, 8, 12, 16, 24, 32, 48, 72, 104px (themes.css). Section bands use `--space-8` (72px)
  top/bottom, `--space-7` on phones. Page-end padding is currently an inline `paddingBottom: 80` on 14 views; use
  `.page-end` (globals.css) instead.
- Radii: `--radius` 10px (cards), `--radius-sm` 6px (inputs, menus, popovers, menu items), `--radius-pill` 8px
  (buttons, pills, chips; the token name is historical). Prefer the tokens over raw `999px`, `12px`, `14px`, `0`.
- Shadows: `--shadow-1` (resting raised card; theme-aware), `--shadow-2` (hover lift and anything floating: menus,
  popovers, the sticky strip, the side panel). Never `rgba(0,0,0,.x)`: it reads grey on paper and vanishes in Dark.
- Motion: `--ease` cubic-bezier(.2,.6,.2,1) for UI (.15–.3s); `--vt-ease` / cubic-bezier(.2,.7,.2,1) for page and
  reveal movement (.26–.6s). Only transform and opacity animate. Every effect sits behind
  `prefers-reduced-motion: no-preference`, and `html[data-lite="1"]` turns movement off. Budgets for the tour and page
  transitions are in CLAUDE.md; re-measure after touching them.

## Shared patterns

- **Cards, three tiers** (themes.css, "Depth"):
  1. *Objects you can open* (`.card`, `.tool`, `.runners a`): `--white` surface, `--hairline` edge, `--radius`, flat
     at rest; `--shadow-2` and a green edge on hover. No movement.
  2. *Figures* (`.score-grid .score`): no box; a rule on top, the number large. Five scores read as one row.
  3. *Asides* (`.calc`, `.choose article`, `.need-best`, `.match-result`): `--surface-2`, no shadow.
- **Pills** (`.share-btn`, `.shortlist-btn`, `.watch-btn`): one rule in globals.css: 12px sans 500, `--green` text,
  `--chip-line` edge, `--radius-pill`; `.on` fills green with `--on-accent`.
- **Buttons**: `.btn` (filled green pill), `.btn.answer` (amber, only for the one primary answer), `.btn.ghost`.
- **Form controls**: `--white` (or `--input-on-brand` on the band), `--line` edge, `--radius-sm`, 16px text.
- **Menus and popovers** (`.share-menu`, `.tip-pop`): `--radius-sm`, `--shadow-2`, items hover with a green wash
  (`color-mix(in srgb,var(--green) 10%,transparent)`), focus ring `--focus`.
- **Focus**: one ring everywhere: `outline:3px solid var(--focus)`, offset 3–4px (inset −3px inside segmented
  controls).
- **Evidence**: `.badge.{official,measured,reported,claim,absent,analysis,pending}` and the solid/hatched fill
  convention (`.ev-bar`, `<EvidenceBar>`). Don't invent new evidence styles.

## Off-system values (audit, 20 Nov 2026)

Fixed in this pass (files owned by the design workstream): see `docs/reports/2026-11-design.md`.

Still open, in files other workstreams own (listed, not edited):

| Where | Value | Suggested token / fix |
|---|---|---|
| views/{Ask,VsIndex,Compare,Shortlist,BestFor,Phones,Explainer,Sources,Glossary,Upgrade,Features,Translate,Learn,Changes,Vs}View.tsx | `style={{ paddingBottom: 80 }}` (14×) | `className="… page-end"` |
| views/BestForView.tsx:217–395 | 14 inline margins/max-widths (8, 14, 18, 760) | `--space-*`, a `.measure` max-width class |
| views/PhoneView.tsx:573 / :608 / :728 | `fontSize: 13`, `color: var(--warn)`, `marginBottom: 28` | `.section-kicker.warn`, spacing token |
| components/WhatChanged.tsx:30 | `color: var(--warn)` on a kicker | `.section-kicker.warn` |
| components/ComparisonView.tsx:64, 72, 115, 247, 284 | font, colour and margins inline | serif figure class, `--muted`, `--space-*` |
| views/FindMyPhoneView.tsx:39 | link colours inline | now covered by `.matcher .text-link` |
| views/{Methodology,Evidence,Learn,Explainer,Translate,NotFound,Vs,Compare}View.tsx | margins 22–36px, max-width 720 | `--space-*`, `.measure` |
| components/Matcher.tsx:304, 328 | margins 14–16px | `--space-4` |
| components/SpecTranslator.tsx:177 | `textTransform: "capitalize"` | fine (content casing) |
| app/globals.css `.value-grid p{font-size:15px}` | out-specifies `.value-big` ("About March 2033" renders 15px, not 30px) | phone page owner |
| components/cine/cine.css:45, 70, 74, 120 | #c8d3ca, #63746b text tints | tour-local; leave unless the tour palette is revisited |
| components/Skeleton.tsx | per-instance width/height inline | fine: shapes, not styling |

Inline styles that are legitimately dynamic (data-driven widths, `--step`, `--cov`) are fine.
