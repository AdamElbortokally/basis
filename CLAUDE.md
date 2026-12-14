# Basis — Project Briefing for Claude Code

> Read this at the start of every session. `README.md` and `docs/` hold the detailed rules; this file is the overview plus the things that aren't written down anywhere else.

## What Basis is

Basis is an evidence-led smartphone site that explains what specs **let a phone do**, not just what it has. Tagline: *Technology, translated.*

> "Specs tell you what a device has. We explain what those things let you do."

Every phone follows the chain **Spec → Hardware → Capability → Real-world benefit → Best use case**.

It is **not** a GSMArena clone, and it is not in a race to have the biggest database. It must work for both phone novices and technical users.

- **Owner:** Adam (GitHub `AdamElbortokally`), based in Egypt.
- **Goal:** a real public site with no errors that stays current as phones release. Comparisons must work for any two phones.

## Non-negotiable rules

1. **Never invent** a spec, benchmark, battery test, temperature, price, release date, update promise or URL. Unverified data is **Data pending**.
2. **Only released phones** go in. Leaks and announcements don't count, and the build enforces this.
   - A phone sold **only in China** waits until it launches somewhere else (see `docs/ADDING-A-PHONE.md`).
3. **Every source URL must be one actually opened** and confirmed to contain the figure.
   - A figure found only in a spec database counts as Data pending, with the reported figure mentioned in `note`.
4. **Scores are never typed by hand.** They are computed in `lib/scoring.ts` from the factors, using `lib/rubrics.ts`.
5. **If a build check fails, fix the data, never the check.** Never weaken validation.
6. **Never push to `main` directly.** Work on a branch and open a PR. Adam reviews and merges, and `main` auto-deploys to the live site.
7. **Hosting must be reachable from Egypt without a VPN.**
   - Netlify is blocked in Egypt, so don't use it.
   - Vercel and GitHub Pages work.
   - Test any new host from Egypt with the VPN off.
8. **Ask Basis must stay free.** It runs on Groq's free tier, so don't introduce paid AI APIs.

Full data rules are in `docs/ADDING-A-PHONE.md`. Update rules are in `docs/UPDATING.md`.

## Stack and commands

- **Framework:** Next.js 16 with React 19 and TypeScript, built as a **static export** to `out/`.
- **Hosting:** Vercel at **basis-phones.vercel.app**. It auto-deploys from `main` on GitHub.
  - Vercel serves `out/` as plain static files (`vercel.json`: `framework: null`, `outputDirectory: "out"`, `trailingSlash`, immutable cache for `/_next/static/`). Don't switch it back to the Next.js preset: that serves Next's own copy of the pages, which skips the post-build CSP step.
- **Node:** 22.18 or newer, pinned in `.nvmrc`.

| Command | What it does |
|---|---|
| `npm run build` | sync registry → validate → scoring tests → understand tests → export data → static build. **Must pass before any PR.** |
| `npm run validate` | data checks only |
| `npm run test:scoring` | scoring and matcher tests |
| `npm run new-phone -- "Brand" "Model" ["official spec URL"]` | creates a draft `data/phones/_slug.ts`; with a URL it opens the official page and pre-fills only the figures found exactly one way (launch intake) |
| `npm run changelog` | logs score and evidence changes for `/changes/`; run after any data or rubric change |

**Commit author** must be name `AdamElbortokally`, email `347063145+AdamElbortokally@users.noreply.github.com`. Vercel's free plan only deploys commits authored by the account owner.

## Where things live

- **`data/phones/*.ts`:** one typed file per phone.
  - Files starting with `_` are unpublished drafts.
  - `index.ts` is generated, so don't edit it.
  - There are currently 45 phones: flagships plus mid-range and budget models on sale in Egypt and Saudi Arabia (Samsung, Xiaomi/Redmi, Honor, OPPO, realme, Infinix, Tecno, vivo and others). Check the folder for the real list.
- **`lib/rubrics.ts`:** every factor, rubric and weight. Priority groups are photography, video, gaming, productivity, battery, travel, ai and value.
- **`lib/scoring.ts`:** the only place scores are computed.
- **One scale (scoring v2, see `docs/SCORING-V2-2026-11.md`):** every headline overall and area score on every surface is the whole-market number (`scorePhone(p)`). The price class (`classOf`, `classBest` anchors) feeds only the labelled second line on a phone page, "Among phones at its price: X/10, rank N of M" (`classStanding`). Never score a surface with `scorePhone(p, "class")`; a test fails if you do.
- **Value is relative, not cheapness:** `5 + 2 × (overall − what the price typically buys)`, fitted at every build in `lib/scoring.ts` (leave-one-out log-linear curve). `data/phones/index.ts` calls `registerMarket(phones)`; scoring Value without a market throws. Value is left out of the changelog snapshot on purpose.
- **Thin and ranking:** a group with 3+ factors and fewer than 3 evidenced is "thin" (labelled "based on N of M factors", never decides a comparison, top use case, best-pick title or Best-page #1). Find My Phone and the Best pages rank with `rankScore` (shrunk towards the market median), never the displayed score.
- **Optional factors** (`ip-rating`, `display-peak-brightness`) add weight only once evidenced; pending they change nothing. After changing `lib/{rubrics,scoring,types}.ts`, re-copy them into `supabase/functions/advisor/_lib/`.
- **Local prices & currencies:** `data/price-sources.ts` lists official-store pages (official brand stores only; validated). Every build runs `npm run prices` (`scripts/update-fx.ts`, `scripts/update-prices.ts`), which rewrites the dated snapshots `data/fx.ts` and `data/prices.ts` and keeps the last good figure on failure. `.github/workflows/daily-prices.yml` triggers a daily Vercel rebuild once Adam adds the `VERCEL_DEPLOY_HOOK` secret. The header country picker (Global/USD, Egypt, Saudi Arabia, UAE, Kuwait, Qatar; `COUNTRIES` in `lib/prices.ts`) sets the display currency and is saved in local storage (`basis-country`; the old `basis-currency` value is migrated on read), listed on the cookie and privacy pages. Official-store prices exist only for Egypt and Saudi Arabia (`MARKETS`); other countries show the US launch price converted at the dated rate. Basis never guesses the country from the network.
- **Other sellers (`data/sellers.ts`):** link-only "Also sold on Amazon" line on a phone page (Amazon.eg/.sa/.ae, no price shown or tracked; `OFFICIAL_STORES` stays brand-stores-only and Amazon blocks automated reads). A link goes in only after the product page was opened and confirmed to be that exact model and storage, sold or fulfilled by Amazon in that country; clean `/dp/<ASIN>` URLs only (validate enforces it). Listings get withdrawn, so re-open them when reviewing a phone.
- **Evidence coverage:** scores with under 60% coverage (`MIN_COVERAGE`) are "provisional." They never rank and never win comparisons.
- **Phone drawings (`components/PhoneIllustration.tsx`, `illustration` block per phone):** original SVG, parametric (rear module shape/position/lenses/extras, front cutout, body, side keys, foldable cover; `lib/types.ts`). Rule change (Nov 2026): **looking at the brand's official product-page pictures in your own browser tab is accepted proof of layout**, recorded as `{url, checked, method: "visual", seen}` (official https domain, in the phone's `sources`; `scripts/validate.ts` enforces it). Never trace, embed, save or copy an image; leave out what you can't clearly see. Procedure and examples: `docs/ILLUSTRATION-DATA-GUIDE.md`; audit: `docs/ILLUSTRATION-AUDIT-2026-11.md`.
- **`lib/matcher.ts`, `lib/compare.ts`:** Find My Phone and comparisons. `components/LiveCompare.tsx` handles picking any two phones on `/compare/`.
- **`data/featured-pairs.ts`:** a curated list (~35) of comparisons pre-built as indexable pages at `/vs/<a>-vs-<b>/` (slugs alphabetical), listed in the sitemap, on `/compare/` and on phone pages. Keep it curated: pre-building every pair grows with the square of the phone count. They live under `/vs/` because `vercel.json` redirects old `/compare/<pair>/` addresses to the live picker.
- **What changed (`/changes/`, RSS `/changes/feed.xml`):** a dated log of every score and evidence change. After editing phone data or rubrics, run `npm run changelog` (`scripts/changelog.ts` diffs the computed scores against `data/changelog-snapshot.json` and appends to `data/changelog.ts`) and commit both; the build fails while the snapshot is stale. Diff logic is in `lib/changelog.ts`; phone pages link their latest entry.
- **`lib/understand.ts`:** the "describe what you need" box. It turns plain words into priorities and filters, with every step shown.
- **SEO:** the public name is **Basis Phones** (plain "Basis" collides with office phones). Titles/descriptions are in `lib/seo.ts` (`PAGE_META` + generators), JSON-LD in `lib/jsonld.ts`; `scripts/check-seo.ts` (in validate) and `scripts/check-out.ts` (after `next build`) enforce them. IndexNow is opt-in (`npm run indexnow`). See `docs/UPDATING.md`.
- **Price-drop notifications:** "Watch this price" (`components/WatchPrice.tsx`) always works on the device; where `NEXT_PUBLIC_VAPID_PUBLIC_KEY` is set (Vercel) it first offers browser notifications with a consent checkbox. Code: `lib/push.ts` (browser), `public/sw.js` (service worker), `lib/alerts.ts` (validation and text; copied byte-for-byte into `supabase/functions/{watch,notify}/_lib/`, checked by `validate`), table `price_watches` (migration `20261102000000`), functions `watch` (stores/removes a push subscription) and `notify` (daily, called by `.github/workflows/daily-prices.yml` after prices are recorded). Secrets, set by Adam only: Supabase `NOTIFY_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`; GitHub `NOTIFY_SECRET`. The privacy and cookie text for it shows only when `SITE.priceAlerts` is on. Email alerts are not built yet (need a sending domain and provider).
- **Home page tour (`components/cine/`):** the landing page is a scroll-driven 3D tour (from Adam's `Basis (1).html` prototype): `CineStage.tsx` renders all text on the server, then lazy-loads `engine.ts` (three.js, pinned at 0.128.0 and bundled; fonts via `next/font` in `fonts.ts`, nothing from a CDN) which drives a sticky stage. Scores and phone names come from `lib/cine.ts` (real data; no AI chip because no phone has AI evidence). Reduced motion, no WebGL or no JS fall back to a plain stacked layout (`data-mode="static"`, or `html:not(.js)`). It is RTL-aware. It stores nothing and has **no Lite mode**: every device gets the same scene, and only the render resolution adapts (a ladder `RES_STEPS` in `engine.ts`: it steps down within about 10 slow frames while moving, and wins a step back after 2.5 s idle, at most 3 times and never if it did not hold; bloom and particles go only after the ladder bottoms out; the start resolution is capped by `PIXEL_BUDGET`). Environment reflections are baked one per idle moment, never while scrolling. Never reintroduce a fixed 30 fps cap or a saved quality switch. **Themes:** the stage has three palettes (`PAL` in `engine.ts`: light/Paper, dark, navy; the matching CSS is the last block of `app/themes.css`, keyed on `<html data-theme>`, so first paint is already right). The engine watches `data-theme` (the theme dots and Auto both change it) and tweens uniforms over ~400 ms without rebuilding the scene; only the few themed canvas textures are redrawn, one per frame. Paper has no bloom or additive glow (contact shadows, ink dust, filmic curve bypassed so the stage equals the page's paper); its stage background hex must match `PAL.light.col.bg` and the CSS. Re-measure frame times in light and dark after changing a palette. **Keep it fast:** never turn on multisampled render targets (4x MSAA on the half-float target cut it to ~23 fps on a retina Mac; edges are smoothed by an FXAA pass instead), and re-measure frame times (scroll the tour and record rAF intervals per scene) after any change to the renderer, post-processing or particles. The page container width is `--shell` (`globals.css`), which grows on wide screens. **Threshold and depth reveals:** everything after the tour sits in `.home-site` (`views/HomeView.tsx`), styled in the last block of `app/themes.css` and switched on by `components/HomeDepth.tsx`. The tour's camera eases back over the last 7% (`KF` in `engine.ts`); the first section (`.plane`) rises with perspective from below (rotateX 8deg, translateZ -80px, opacity .6 to 1) under a flat ink-to-paper fog seam (`.threshold`) with an amber hairline that fades; a faint CSS-only afterglow (glow plus perspective grid, parallax) dissolves by the third section; later sections, tool/feature/chain/method tiles reveal with a small staggered rise and tilt (every second tile deeper); a slim fixed depth rail (>=1100px) runs from "Intro" to "The site"; eyebrows get mono section numbers via CSS counters. Reveals use scroll-driven animations (`animation-timeline: view()`, `data-rv-mode="css"`), else an IntersectionObserver adding `.rv-in` (`"io"`). Default state is visible: nothing hides until JS adds `.rv-ready`, which it never does under reduced motion; `html[data-lite="1"]` (set by `engine.ts` HomeDepth from device hints only, before the tour loads) turns movement off and leaves the static seam and glow; without JS the layout is plain. Animations use `backwards` fill so hover transforms still work. Reveal targets are listed in both `HomeDepth.tsx` (`TARGETS`) and the CSS; keep them in step. **Measure:** serve `out/`, scroll 24 px per rAF from the top to 2600 px past the tour and bucket frame gaps into tour/seam/site (median 16.7 ms, p95 < 22 ms, nothing over 50 ms); check Paper, Dark and Navy, English and Arabic.
- **Navigation (side menu):** the top bar (`components/Header.tsx`) is the name and one Menu button; every page, every feature (registry `data/features.ts`, deduplicated against `NAV`/`FOOTER_NAV`), the language, country and theme live in `components/SideNav.tsx`, a modal panel from the start edge (the right in Arabic) with search, focus trap, Esc and restored focus, closed state `inert` but links kept in the HTML. It sits outside `<header>` because the header's blur traps fixed children. Open by pointer does not focus the search box (no phone keyboard pop-up). New pages go in `NAV`/`FOOTER_NAV` or the feature registry, never as top-bar links. CSS is the last block of `app/themes.css`.
- **Page transitions:** every internal link is a plain `<a>` (full page load), so moving between pages uses the browser's cross-document View Transitions: `@view-transition{navigation:auto}` plus `::view-transition-*(root)` keyframes at the end of `app/globals.css` (old page recedes in perspective into a `--paper` fog, new page rises; the back button reverses it; horizontal drift mirrors via `--vt-x` in RTL; transform and opacity only, 260/400 ms; the sticky header has its own `view-transition-name` so it stays put; `::view-transition{pointer-events:none}` so clicks are never blocked). No click handler; unsupported browsers navigate as before. `lib/page-transition.ts` (`planTransition`, tested by `npm run test:transition`) is inlined in `<head>` and skips the effect for low-powered devices (device hints), reduced motion, reload/replace, English/Arabic switches and non-page files; it stores and reads nothing. The tour waits for `window.__basisVT` before building its scene. Without JS the CSS effect still plays in supporting browsers. **Measure:** cross-document frames can't be sampled from the page, so run a rAF sampler around `document.startViewTransition()` on the built `out/` (same keyframes) on a phone page and on the live home tour (target median 16.7 ms, no frame over ~35 ms after the first capture frame), and confirm a real link click sets `window.__basisVT` on the new page. Re-measure after changing the keyframes or what is named for transitions.
- **Security headers / CSP:** every page gets a per-page `<meta http-equiv="Content-Security-Policy">` from `scripts/add-csp.mjs` (runs after `next build`; `npm run check:csp` verifies). It hashes each page's inline scripts, so new inline scripts are covered automatically; never add `'unsafe-inline'`/`'unsafe-eval'` to `script-src`. A new third-party origin (fetch, image, font) must be added to its policy. `vercel.json` sends the header-only parts (`frame-ancestors`, nosniff, Referrer-Policy, Permissions-Policy); its CSP header must never carry `default-src` or `script-src` (it would block the hashes).
- **`scripts/validate.ts`:** fails the build on missing sources, mislabelled evidence, unreleased phones, hand-typed scores, and similar problems.
- **Arabic (`/ar/`):** every page exists in English and Arabic (RTL). Pages are shared views in `views/`, rendered by thin routes in `app/(en)/` and `app/(ar)/ar/` (two root layouts).
  - UI strings: `t(locale, "English")` looks up `lib/i18n-ar.ts`, keyed by the English text; `msg()` marks constants. Phone write-ups: `data/phones-ar/<slug>.ts`, applied by `lib/localize.ts`.
  - `scripts/check-i18n.ts` (in `npm run validate`) fails if a translation changes a number or a UI string has no Arabic; untranslated phone sentences are a warning. New phones and edited sentences need Arabic in the same PR.
  - Ask Basis is instructed to answer in the question's language.
- **`reference/Basis-launch-v1.html`:** Adam's original prototype. `app/reference.css` is the untouched design reference, and `app/globals.css` extends it.

### Evidence types

- Official specification
- Manufacturer claim
- Independent measurement
- Independent report (main camera sensor size named in a full review only)
- Basis analysis
- Data pending

See the table in `docs/ADDING-A-PHONE.md` for when to use each.

## Ask Basis (AI advisor)

- **Frontend:** `components/Advisor.tsx`, at the `/ask/` page. It is hidden unless `NEXT_PUBLIC_ASK_BASIS=on` is set in Vercel.
- **Backend:** Supabase edge function `advisor` in project `kyerqqlwkusedouyhkex`. Source is in `supabase/functions/advisor/`.
  - It reads the live site's `/data/phones.json`, which `scripts/export-data.ts` generates on every build.
- **If you change scoring:** re-copy `lib/{rubrics,scoring,types}.ts` into the function's `_lib/` folder and redeploy the function. Otherwise the advisor's scores will drift from the site's.
- **Model:** Groq free tier, with fallback models.
  - Needs the Supabase secret `GROQ_API_KEY`. Adam manages it himself.
  - Usage is capped at 120 questions per day and 10 per visitor per hour. Rate limits are stored in the `advisor_requests` table.

## Legal pages (privacy, terms, cookies)

- `app/privacy/`, `app/terms/` and `app/cookies/` describe exactly what the site does with data. **Any change to data handling must update them in the same PR**, and bump `SITE.legalUpdated` in `lib/site.ts`. That includes adding analytics, cookies, embeds, a new third-party service, storing Ask Basis questions, or changing rate-limit retention.
- The site currently sets **no cookies** and has no analytics, and fonts are self-hosted via `next/font`. That is why there is no cookie banner. Adding any tracker means adding consent first.
- Ask Basis sends nothing until the visitor ticks the consent box in `components/Advisor.tsx`. Keep it that way.
- The advisor function deletes `advisor_requests` rows older than 24 hours. The privacy policy promises this.
- `SITE.contactEmail` must be a real inbox. Production builds fail while it is `null`.
- Don't write absolute claims about Ask Basis ("never wrong", "only ever uses…"). Say what it is *instructed* to do.

## Design direction

- **Look:** premium, editorial, clean and fast.
- **Fonts:** IBM Plex Serif and IBM Plex Sans.
- **Palette:** paper background (`#f5f3ed`) with deep green (`#184b3a`).
- **Avoid** the generic AI-generated SaaS-dashboard look. Adam wants it to feel alive, not like a spreadsheet of specs.
- Keep it responsive, accessible, performant and SEO-friendly, with data kept separate from presentation.

## Accounts and access

No passwords, API keys or tokens belong in this file or anywhere in the repo. Access comes from logins on Adam's computer.

| Service | Account / identifier | How Claude Code gets access |
|---|---|---|
| **GitHub** | user `AdamElbortokally`, private repo `AdamElbortokally/basis` | Adam's own git login on this computer. For PRs: `gh auth login` (GitHub CLI). |
| **Git commit identity** | name `AdamElbortokally`, email `347063145+AdamElbortokally@users.noreply.github.com` | Set with `git config user.name` / `git config user.email` in this repo. Check before the first commit of a session. |
| **Vercel** | project serving `basis-phones.vercel.app`, Hobby (free) plan, connected to the GitHub repo | Not needed for normal work: merging to `main` deploys automatically. Environment variables, including `NEXT_PUBLIC_ASK_BASIS`, are changed by Adam in the Vercel dashboard. |
| **Supabase** | project `kyerqqlwkusedouyhkex` (edge function `advisor`, table `advisor_requests`) | Supabase connector, which should show in `/mcp`. Secrets such as `GROQ_API_KEY` are set by Adam in Supabase → Edge Functions → Secrets. Never ask for, print or store them. |
| **Groq** | free-tier account, key lives only in Supabase secrets | None needed. |

If an action needs a login Claude Code doesn't have, stop and tell Adam which command to run (for example `gh auth login`). Never ask him to paste a password or key into the chat.

## Automations (already running in the cloud — don't duplicate them)

These are scheduled Claude tasks on Adam's account. They each clone this repo themselves.

- **Weekly phone update** (Saturdays): adds newly released phones and new evidence, then opens a `weekly-update-YYYY-MM-DD` PR.
- **Site health check** (every 3 days): builds, crawls the site, and opens a `health-fix-YYYY-MM-DD` PR for small, safe fixes.
- **Improvement ideas** (every 3 days): a report of ideas only, with no code changes.

When working locally, check for open PRs from these before starting overlapping work.

## Roadmap (not yet built)

- Technology explainers
- Launch analysis and news
- Later: laptops, tablets, earbuds, watches and cameras, using the same framework

## Agent loop (Claude Code -> Devin -> Antigravity)

Full rules: `AGENTS.md`. In short:

- **Start of every session:** if `.agent-lock` names `devin` or `antigravity`, another agent owns the folder. Read only; don't edit, commit or start servers until it's gone. Then, if `QA_REPORT.md` says `Status: ISSUES`, fix those issues first, and when they're all fixed, delete the issues from the report or set `Status: PASS`.
- **Near your usage limit in this repo:** write the `.devin-handoff.md` brief as usual (commit a checkpoint first), but launch `nohup scripts/agent-loop/devin-then-qa.sh .devin-handoff.md >/dev/null 2>&1 &` instead of `~/.claude/scripts/devin-handoff.sh`. It runs Devin, then Antigravity's QA pass.
- **Finished a feature yourself (not near the limit):** after `npm run build` passes, launch `nohup scripts/agent-loop/qa.sh >/dev/null 2>&1 &` and stop editing until the lock is gone.
- Port 3100 is the QA server's. Use another port for your own dev server.

## How to work with Adam

- Act as product strategist, UX designer, researcher, architect and developer combined.
- **Challenge weak ideas** instead of agreeing by default.
- Work iteratively, and leave things easy to pick up in the next session.
