# Basis — progress log

The running record of multi-agent work on Basis, so any session can pick up where the last stopped. Newest run first.
Rules of the project live in `CLAUDE.md` and `docs/`; this file is only status, decisions and what's next.

---

## Run 2026-11-20: orchestrated review and build (integration branch `orchestra-2026-11-20`)

### State of Basis (verified 20 Nov 2026 from the code, a full build and the live site)

This replaces the brief's description of the site; where they differ, the code wins.

**Stack.** Next.js 16 (16.4.3 on `main`, 16.4.6 from PR #65) + React 19 + TypeScript, static export (`out/`, 294
pages in English and Arabic), Vercel (all recent deploys green; a daily rebuild refreshes prices). Supabase edge
functions: `advisor` (Ask Basis, Groq), `prices`, `watch`, `notify`. three.js 0.128 for the home tour. One
concatenated stylesheet (`scripts/build-css.mjs`), no CSS or UI framework.

**Data.** 47 published phones, 13 brands, one TypeScript file each plus an Arabic file. 35 have an overall score;
12 are provisional (<60% evidence). Evidence slots: 693 official specification, 201 independent measurement,
38 manufacturer claim, 21 independent report, 7 confirmed absent, 212 Data pending. Weakest: independent camera
and video tests pending on 35 phones, so Video is thin on 36 of 47. Official store prices: 18 pages, only 4 in
Egypt (14 in Saudi Arabia). What changed: 165 entries, newest 7 November.

**Features live.** Library (search, brand/price/best-for filters, sort); phone pages (scores with evidence
coverage, Basis chain, proof toggle, EG/SA prices with drop alerts, storage guide, best for/avoid if, share);
compare any two + 35 curated `/vs/` pages; Find my phone (plain-language box, budget, sliders, formula shown);
Best by budget + 30 best-for pages; Shortlist; Upgrade check; Spec translator; Learn; Glossary (15 terms);
Methodology; Evidence ledger; Sources; What changed + RSS; Ask Basis; push price alerts; country picker; 3D scroll
tour on the home page; cross-page transitions; side menu; Paper/Dark/Navy themes; share cards for phones and pairs.
Ask Basis and price alerts are on in production but off in local builds (their env vars live in Vercel).

**Health.** Full build passes, every test and check passes. Live crawl: 292 sitemap pages and 441 internal links,
0 broken. No horizontal overflow at 390 px or 820 px on 26 English and Arabic page types. Lighthouse, axe and
contrast: not measured before this run.

**Broken (verified).**
1. Next.js 16.4.3 has seven moderate advisories (fixed in 16.4.6; low live risk for a static export) and makes a
   fresh local build stop once. → PR #65.
2. The Arabic "not found" page throws React hydration error #418 (the only console error on the site).
3. Phone pages say "Includes 1 areas that rest on…" (no singular), English and Arabic.
4. Find my phone at 390 px: "Photography" breaks mid-word in the "No black boxes" table.
5. Library cards cut area labels ("PRODUCTIVI…").
6. Ten phones show 1–4 English sentences on their Arabic pages; Moto G 2026 has no video evidence.
7. `scripts/e2e.cjs` can't run (Playwright isn't a dependency); no browser test exists in the build.

**Weak.** Independent camera/video evidence; Egypt prices; no new phones since 7 Nov (weekly PR #63 is a draft).
Design: inner pages are long and text-dense (a phone page's hero is ~1,400 px tall on a phone before the drawing),
uniform bordered cards and a mono all-caps label over every section read as a dashboard; the home tour uses
Bricolage Grotesque + Instrument Sans while every other page uses IBM Plex, so the hand-off changes typeface.

**Mismatches with the brief.** The brief described "Node build.js + data/phones.js, no framework, 8 phones"; the
code is Next.js + TypeScript, one data file per phone, 47 phones, ~25 features. Already built: the 3D scroll hero
and page transitions, the "simplify technology" message (the hero line), the plain-language matcher with "why it
fits" (30 scenario tests), SEO with structured data, share images and sitemap. CLAUDE.md forbids a Lite mode or
fixed fps cap, and names IBM Plex as the fonts while the tour uses two others (from Adam's prototype).

### Plan and ownership

Each builder works in its own git worktree and branch, inside the files it owns. Anything outside them goes
through the orchestrator. Conflict hot spots were split up front: Arabic strings in `lib/i18n-ar-design.ts`,
`lib/i18n-ar-matcher.ts`, `lib/i18n-ar-pages.ts` (a key may live in only one list; `check-i18n` fails otherwise)
and per-area styles in `app/matcher.css` and `app/pages.css`.

| Workstream | Branch | Owns | Mission |
|---|---|---|---|
| 1 Experience & design | `orch/design` | home tour (`components/cine/`), `views/HomeView.tsx`, `HomeDepth`, `app/globals.css`, `themes.css`, `score-visuals.css`, `rtl.css`, shared components (Header, SideNav, SiteShell, ShareButton, ThemeSwitch, CountrySwitch, Skeleton, Tip), `lib/theme.ts`, `lib/page-transition.ts`, `lib/i18n-ar-design.ts` | Design-system audit and doc; make inner pages less "dashboard" inside the paper/green identity; typeface-seam recommendation; no tour rebuild |
| 2 Intelligence & data | `orch/intelligence` | `lib/understand.ts`, `lib/matcher.ts`, `lib/explain.ts`, Find my phone UI (Matcher, NeedFinder, AnswerCard, FindMyPhoneView), `app/matcher.css`, `lib/i18n-ar-matcher.ts`, matcher tests, `data/phones-ar/`, evidence-label fixes in `data/phones/` | Synthetic-customer report before any weight change; understanding fixes; data audit; Arabic gaps |
| 3 Pages & quality | `orch/pages` | phone page, library, compare (`ComparisonView`, `LiveCompare`, `/vs/`), glossary + `Term`, methodology, not-found pages, SEO libs and card images, `data/features.ts`, `app/pages.css`, `lib/i18n-ar-pages.ts` | Verified bugs; compare shows both values; tooltips; quick-view check; accessibility and performance pass |
| 4 Reviewer | read-only | — | Review the merged result against the rules and the brief; ranked issues; pass/fail |

Shared tools added for every agent: `npm run build:noprices` (the full build without the live store reads),
`npm run qa:pages` (`scripts/qa/page-check.mjs`: real viewport emulation, overflow, console errors, failed
requests, screenshots, Paper/Dark/Navy) and `npm run qa:crawl` (`scripts/qa/crawl.mjs`: sitemap + link crawl).

### Agent results

_Filled in as each workstream reports._

### Open issues

_Filled in after review._

### Next steps

_Filled in at the end of the run._

### Related pull requests

- #65 Next.js 16.4.6 security patch (independent; merge first).
- #62 Best pages "Top 3 of N" label (open; touches `views/BestView.tsx` and `lib/i18n-ar.ts`).
- #63 Weekly update 2026-11-14, vivo X500 Pro (draft, from the weekly automation).
