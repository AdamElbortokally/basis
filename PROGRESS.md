# Basis — progress log

The running record of multi-agent work on Basis, so any session can pick up where the last stopped. Newest run first.
Rules of the project live in `CLAUDE.md` and `docs/`; this file is only status, decisions and what's next.

---

## 29 December 2026: two Honor phones live

**Live since 29 December.** Pull request 117: a sold-out Honor phone shows as out of stock without a guessed memory size. Pull request 118: Honor Magic9 Pro Max and Honor X9e Pro, and the Galaxy A18's measured refresh rate.

**Waiting on the branch `honor-memory-2026-12-29`.**
- Honor X9e Pro price in Saudi Arabia. The store's names count virtual memory ("24GB*+256GB"), so `honorVariant` in `lib/offers.ts` reads the real memory from the page's own footnote and gives no price without it. The Supabase `prices` function must be updated with the new `_lib/offers.ts` **before** the merge.
- Best pages state the real ranking rule (under 80% evidence, or fewer than 3 factors, is pulled towards the typical phone) and say on each phone when it applied. The order is unchanged.
- Arabic months and minutes agree with their number ("6 أشهر", not "6 شهرًا"), through `countAr`.
- iPhone 17 Pro and 18 Pro no longer say the sensor size is unscored: it is scored, from GSMArena's reviews.

**Decisions for Adam (each changes scores, winners or price tiers).**
- When only one of two phones has a camera or video test, should Compare still name a winner?
- UK launch prices include 20% VAT and US prices do not. Take it out before converting?
- Raise the top of the battery scale above 10,000 mAh, so the Honor X9e Pro (11,000) can be scored?

---

## 28 December 2026: labelled figures live, POCO F9 series added

**Live since 28 December (pull request 112).** 71 newly proven facts, and 104 figures on 66 phones that Basis has not verified.
- The unverified figures are in `data/reported.ts`. A phone page shows them beside "Data pending" with the site's name, a link and the words "not verified". They never reach a score, a ranking, a comparison or `/data/phones.json`; `npm run test:reported` and `check:out` fail if they do.
- When a figure gets real evidence, delete its line there. Never add one the maker's own page contradicts (two were removed for that: vivo V70 FE and realme 16 Pro+ update years).

**Also launched on 28 December, approved by Adam (branch `beginner-fixes-2026-12-28`).**
- New phones: POCO F9 Pro and F9 Ultra (on sale since 1 September 2026). Official figures and Notebookcheck's tests were each read by two agents. Their overall score is provisional until a main sensor size, camera test or battery test exists.
- Galaxy S25 FE: US launch price $649.99, from Samsung's US release, read by two agents.
- New phones: OPPO Reno17 F (Indonesia) and vivo V80 FE (India), both on sale since 23 December 2026. Brand pages read by two agents. No independent tests yet. The V80 FE's eSIM is pending because two vivo pages disagree.
- Find my phone puts the question before the formula on phones. Compare opens on Galaxy S26 and Xiaomi 17T (`START_PAIR` in `data/featured-pairs.ts`).
- `npm run qa:pages` now fails when a page does not load. Before, it printed "ok" for Chrome's own error page.

**Decisions for Adam (each moves other phones' scores).**
- Raise the top of the graphics scale above 8,500, so the Motorola Signature 27 (8,520) can be scored?
- Raise the top of the brightness scale above 4,500 nits, so the POCO F9 Pro and F9 Ultra (4,500) and the vivo X500 Pro Max (5,000) can be scored?

**Egyptian prices for 7 OPPO phones (28 December).** Read daily from www.oppostore.com, the shop that OPPO Egypt's own "Buy now" links open (run by OPPO's exclusive distributor; Adam accepted it as official). Reader: `oppoEgyptPrices` in `lib/offers.ts`. A page there also lists other phones, so only versions with the page's own product id count. The Supabase migration and the `prices` function were updated first; keep that order for any new store.

**Sites that refuse automated visits. Leave them alone.**
- GSMArena sent our browser to a paid gate for robots on 28 December (HTTP 402). Before that it asked us to slow down.
- Notebookcheck opens. Its reviews show Geekbench 7 first; Basis scores Geekbench 6, further down the same page. Do not mix them up.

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

All three builders were stopped by the account's 5-hour usage limit (three times in all) and resumed from where they stopped; nothing was lost. The worktree tool created their worktrees from `main`, not the integration branch, so each builder created its branch at the scaffolding commit itself.

**1 Experience & design** (`orch/design`, report `docs/reports/2026-11-design.md`, reference `docs/DESIGN-SYSTEM.md`)
- Section kickers are a quiet sentence-case sans line instead of mono capitals (61 uses); mono stays only on data labels.
- Three card tiers instead of one bordered card everywhere; the five score cards on phone pages became one ruled row of figures.
- Contrast fixes: Paper focus ring from 1.96:1 to 4.4:1, a Dark filter chip from 1.9:1.
- Share button, storage guide and budget box brought onto the shared tokens; form controls share one radius.
- Side menu takes focus straight away when opened by keyboard; the Share menu closes when focus leaves it; theme swatches are 30px on phones.
- Tour engine untouched. Typeface recommendation for Adam: move the tour to IBM Plex and swap DM Mono for Plex Mono (one family, saves about 70 KB on the home page, and Arabic tour text stops falling back to Arial).

**2 Intelligence & data** (`orch/intelligence`, reports `docs/reports/2026-11-personas.md` and `2026-11-data-audit.md`)
- 36 synthetic customers plus 8 slider runs and 32 wording variants (`npm run personas`). Budgets are always respected; 22 of 47 phones never reach a top 3.
- Biggest finding: Egyptian-pound budgets are never checked against an Egyptian store price. Only 4 phones have one (Galaxy S26 models from 45,950 EGP), and 8 unpriced phones, including the budget models Egyptians shop for, drop out of every budget search.
- The answer card now says which price each budget was checked against (store price, US launch price, or another country's launch price converted), which phones were left out for having no price, and labels provisional and thin scores honestly.
- Understanding: Gulf and Modern Standard Arabic phrasing, diacritics, outdoor work, spec figures; heat and lag count for Gaming only when a game is named.
- New filter: an explicit, un-negated "waterproof" ask limits results to IP67 or better (37 of 47 phones qualify). Adam to confirm.
- The 20 English sentences on 10 phones' Arabic pages are translated; "Photograph-y" fixed; the Arabic formula reads right to left.
- Data audit (report only), via `npm run audit:data`. The orchestrator restored the Pixel 10 Pro telephoto note that a 5 Nov drawing commit had overwritten.
- No weights, rubrics or scores changed. Proposals A–F wait for Adam.

**3 Pages & quality** (`orch/pages`, report `docs/reports/2026-11-pages.md`)
- Arabic not-found hydration error #418 fixed (the 404 frame no longer depends on the address; it has no side menu for now).
- "Includes one area / two areas" in both languages; library labels no longer cut.
- Phone pages: a quick view near the top moves "Great for / Less ideal for" up from the verdict, and the empty right column on desktop is filled.
- Compare: "Ahead/Behind" lines show both phones' figures; glossary terms linked; `/compare/` is 202 KB → 130 KB compressed.
- Tooltips read by screen readers and open as a sheet on phones; library search handles "galaxy ultra", "iphone pro max" and Arabic names and digits, with a "Clear all filters" button.
- Checks strengthened: every page must have its own share image. New `scripts/qa/axe-check.mjs`.

**4 Reviewer**
- Round 1: FAIL on four major issues in Find my phone (a converted price labelled "US launch price"; the waterproof filter ignoring negation; everyday words like pool and rain switching it on; heat words forcing Gaming). Sent back to the intelligence builder.
- Round 2: PASS. No hard-rule breach (no invented data, scoring files untouched, no weakened check, nothing new stored or sent).
- Measurements (local, production-like build): 144 page checks clean; axe 0 violations on 10 pages in English and Arabic; crawl 292 pages, 0 broken links; Lighthouse accessibility, best practices and SEO 100; performance 85 (phone page), 88 (Find my phone), 65 (home, versus 75 live — likely the local server).

**Round 3 (22–23 Nov, after Adam's decisions: keep the waterproof filter, provisional never #1, price line in Find my phone, Plex tour)**
- Intelligence: a provisional score never decides Find my phone's best match (the phones it holds back are named); the answer adds "Among phones at its price: X/10, rank N of M" (`classStanding`); Egyptian store prices 4 → 8 phones (Samsung Egypt pages for Galaxy S25 Ultra, Z Fold8, A57, A37, all read by `npm run prices`); Saudi 14 → 16; understanding of hedges, soft wishes, "now and then", "don't mind about" and Arabic "مش/ليست مهمة".
- Design: the 404 frame has the side menu back (no hydration error); the tour uses IBM Plex (Arabic: Noto Naskh and Plex Sans Arabic) and Plex Mono replaces DM Mono site-wide (home fonts 173 → 106 KB); `formatMonth`/`formatDate` moved to `lib/dates.ts`, so the full phone catalogue is no longer in browser bundles (164 KB less gzipped JS on home, phone, compare and Find my phone pages). Home Lighthouse stayed at 63 locally: the remaining blocking time is one long task in the tour's scene build.
- Review (done in the foreground by the orchestrator): PASS. All 15 test suites and validate pass; A37 Egyptian prices match Samsung Egypt's live page; page-check clean on 404, home, compare in en/ar, Paper/Dark/Navy, 390/1440; value comparison and Arabic text intact.

**Follow-up 24 Nov (orchestrator, in the foreground)**
- Egyptian prices 8 → 11 phones: Galaxy A07, A17 5G and A27 are read from their Samsung Egypt product pages. `samsungProductPrice` in `lib/offers.ts` takes the model code and storage from the page address and the memory from the page's buying-options table, and gives no price when any of them disagree (RAM is left unstated when the table gives storage only). New `npm run test:offers` (in the build). **At launch, redeploy the Supabase `prices` function** with the new `_lib/offers.ts`; it reads the live `/data/price-sources.json`, so the new pages count only after the merge.
- Home tour start-up: the shader programs were compiled for the screen but the scene is drawn into the composer's float buffer, so the first frame compiled them all a second time. They are now compiled for the real target, a few materials per ~10 ms task. The first draw waits for the driver's background compile (`KHR_parallel_shader_compile`), and the scene build pauses between its phases (`startStage` is now async). Local Lighthouse (3 runs each): performance 70–73 → 82, total blocking time about 710 → 275 ms, longest tour task 314 → under 60 ms. The first tour frame comes slightly earlier (about 475 → 415 ms). Scrolling during start-up ends in the same state as before (en/ar). Headless scroll frame gaps are unchanged (median 16.7 ms in Paper, Dark and Navy, en and ar); that is a headless check, not a real-device GPU measurement.

### Open issues

- **Other brands' Egyptian stores** have no price reader yet.
- **Adam's remaining decisions:** personas proposals C–F (a just-over-budget band for converted prices, more Egyptian store pages); Product JSON-LD `offers`.
- Home performance: the styles are now inside the home page (`scripts/inline-home-css.mjs`, run by `postbuild`). Measured 28 December 2026 in local headless Chrome at phone size, 1.6 Mbps, 150 ms delay, 4x slower processor, middle of 3 runs: first view 1.25 s to 0.45 s in English, 1.45 s to 0.47 s in Arabic. Still open: re-measure tour frame times on a real device (headless can't judge GPU cost).
- Arabic pages still load the English font rules (one 15 KB stylesheet, 1.8 KB compressed). The duplicate copy English pages loaded is gone: `components/latin-fonts.ts` is now the only place Plex Sans and Serif are declared.
- The Arabic text on the 404 frame uses the system Arabic font (the frame loads only the English fonts).
- Arabic fonts: measured on 8 Arabic pages, every loaded Plex Sans Arabic weight is in use (200–1,805 elements each), so nothing was trimmed; only Noto Naskh 400 is nearly unused (14 elements).
- Moto G 2026 has no video evidence; a native Arabic speaker should review the new Arabic.

**Fixed on 21–22 Nov (follow-up to the open issues):** negations after the word ("camera isn't important", "waterproof is not needed", Arabic "مش ضروري") and "occasional games"; the Arabic not-found page is Arabic and right-to-left on /ar/ addresses with the Arabic message first; the empty band between the radar and the drawing on phones (about 170px to 95px); Plex Serif italic no longer downloaded (phone page fonts 169 KB to 101 KB, home 223 KB to 170 KB); Find my phone reason dots use theme tokens; library card links are named by their visible text. Checks: full build, understand and scenario tests, page-check (Paper/Dark/Navy, 390/1440, 12 pages), axe 0 violations at any level on 6 pages in Paper and Navy.

### Next steps

1. Merge PR #65 (Next.js 16.4.6) first, then #62 if wanted, then the integration PR, then redeploy the Supabase `prices` function. No changelog entry is needed: no score changed.
2. Decide the remaining open questions above.
3. Next orchestration: render-blocking CSS, and Egyptian store prices for other brands.

### Related pull requests

- #65 Next.js 16.4.6 security patch (independent; merge first).
- #62 Best pages "Top 3 of N" label (open; touches `views/BestView.tsx` and `lib/i18n-ar.ts`).
- #63 Weekly update 2026-11-14, vivo X500 Pro (draft, from the weekly automation).
