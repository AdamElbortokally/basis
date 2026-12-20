# Batch B5 notes — phones added

Worktree: `/Users/adammohamed/basis-devin-phones-b5`, branch `devin/phones-b5`.
Method: every figure comes from a page actually opened (curl + strip, webfetch, or `/tmp/b5/render.sh` headless-Chrome dump). GSMArena rate-limited all session; unconfirmed factors are Data pending.

## Completed (5 phones, all committed and validating)

### 1. Infinix Hot 60 Pro+ (`infinix-hot-60-pro-plus`, commit ac4eb82)
URLs fetched:
- `https://www.infinixmobility.com/eg/...` product + specs pages (EG, server-rendered)
- `https://sa.infinixmobility.com/...` product + specs pages (SA)
- PRNewswire launch PR: $150 launch price, 2025-07-25, XOS 15.1, 3 OS upgrades + 5yr patches
- Gizguide review: Geekbench 6 722/2002, 3DMark Wild Life Extreme 1,363
- `https://eg.infinixmobility.com` bare-domain availability URL was REJECTED by the country-host check; no availability entry kept (validation passes without it).
Pending: illustration `verified: null`; camera "generic"; several benchmark/independent factors.

### 2. Infinix Note 50 Pro+ 5G (`infinix-note-50-pro-plus`, commit a1ecfe1)
URLs fetched:
- `https://sa.infinixmobility.com/note-50-pro%2B-5g` and `/specs/note-50-pro%2b-5g` (rendered via render.sh; SA spec page is Arabic but readable)
- `https://www.infinixmobility.com/...` EG product/specs pages
- PRNewswire launch PR: $370, 2025-03-20/21
- Yugatech review: GB6 1,149/3,868; WLE 2,936; nanoreview; prophotos
Specs used: X6856, Dimensity 8350 Ultimate, 163.36×74.53×7.99mm, 209g, 6.78" FHD+ 144Hz AMOLED, 50MP OIS + 50MP OIS periscope + 8MP UW, 32MP front, 5200mAh, 100W wired + 50W wireless MagCharge, UFS4.0+LPDDR5X 256+12GB, XOS 15, IP64, dual nano SIM.
Pending: GSMArena Active Use Score (rate-limited); DXOMARK factors.

### 3. Infinix Smart 10 (`infinix-smart-10`, commit 002fdad)
URLs fetched:
- `https://www.infinixmobility.com/eg/...` spec/product pages (X6725)
- Mobility India PRNewswire: India launch ₹6,799, 2025-07-25
- `https://www.benchmarks.ul.com/...` median Wild Life Extreme 157
Specs used: Unisoc T7250, 6.67" 720p 120Hz LCD, 8MP+8MP, 5000mAh 15W, IP64, eMMC, microSD to 2TB, XOS 15.1/Android 15, 3GB/4GB RAM, 64/128/256GB.
Pending: most independent factors.

### 4. Tecno Camon 50 Pro — 4G model (`tecno-camon-50-pro`, commit f5dd5d6)
URLs fetched:
- `https://www.tecno.com/eg/phones/tech-specs/techspecs/camon-50-pro/` (Arabic spec page)
- `https://www.tecno.com/eg/phones/product-detail/product/camon-50-pro/` (EG product page; also used for availability entry)
- `https://www.tecno.com/phones/product-detail/product/camon-50-pro/` (global product page)
- `https://www.notebookcheck.net/Tecno-Camon-50-4G-and-Camon-50-Pro-4G-arrive-with-an-updated-design-new-chip-and-a-bigger-battery.1228590.0.html` (2026-02-18: Kenya pre-order KES 38,999 ~ $302; 6150mAh for 4G; unveiled ~Feb 17 2026)
- `https://wanda-techs.com/en/android-en/tecno-camon-50-pro-specs-price-review/` (≈179g, Android 16/HiOS 16, up to 3 major updates)
Notes: EG/SA site lists the 4G `camon-50-pro` (Helio G200 Ultimate, 2G/3G/4G). A separate 5G variant (Dimensity 7400 Ultimate, 6500mAh) exists — file documents it. Battery conflict: Tecno says 6500mAh, Notebookcheck/wanda say 6150mAh — both recorded. Video factors pending (Tecno lists no video modes). No availability entry for SA (model not listed there, checked Dec 2026).

### 5. Tecno Spark 50 (`tecno-spark-50`, commit 18a9cc3)
URLs fetched:
- `https://www.tecno.com/eg/phones/tech-specs/techspecs/spark-50/` (Arabic spec page)
- `https://www.tecno.com/phones/product-detail/product/spark-50/` (global product page)
- `https://www.tecno.com/eg/phones/product-detail/product/spark-50/` (EG product page; availability entry)
- `https://www.justmobile.com.pk/tecno-spark-50-review/` (spec-sheet review: PKR 43,999 6GB+128GB, microSDXC, 1440p@30fps claim — conflicts with PTG's 1080p; 210g vs PTG's 179g)
- `https://www.pinoytechnoguide.com/smartphones/tecno-spark-50` (announced 2026-05-04, ₱6,999/₱7,999, full spec table)
Specs used: Android 16/HiOS 16, Helio G81, 6.78" 720×1600 120Hz IPS LCD, 50MP f/1.9 + 8MP f/2.0, 7000mAh 18W, IP64, microSD to 2TB, 4G only, no NFC, DTS speakers, IR blaster, FreeLink 2.0.
Pending: video resolution conflict, weight conflict, no benchmarks, no update promise found (Beebom's "1 year support" not opened).

## Remaining (5 phones to reach 10)

Planned: Tecno Pova 8 Pro 5G (or swap — check EG/SA lineup), itel S25, Motorola Edge 60 Pro, Motorola Razr 60 Ultra, +1 (reserve: Tecno Pova 7 Ultra; Moto G Stylus 2025 — or another current EG/SA model). Starting-list models already covered: Infinix Note 50 Pro+ (Note 50 Pro not yet added — may count as the +1 or swap), Tecno Camon 40 Premier/Pro, Tecno Spark 30 Pro, itel S25, Moto Edge 60 Pro, Moto Razr 60 Ultra. Check `ls data/phones` for existing slugs before adding (e.g. tecno-camon-50-ultra already exists).

## Swaps so far
- Camon 40 Premier / Camon 40 Pro / Spark 30 Pro (starting list) replaced by current EG/SA lineups: Camon 50 Pro (4G), Spark 50, and pending Pova 8 Pro 5G — verify against `tecno.com/eg` and `tecno-mobile.com/sa` lineups.
- Infinix Note 50 Pro (non-plus) still a candidate for slot 10.

## Process notes for the next session
- Per phone: `npm run new-phone -- "Brand" "Model"` (creates `_slug.ts` draft — rename to `<slug>.ts` after filling), write EN file, write AR file translating EVERY English string (numbers must be identical Western digits — write "5 years"→"5 سنوات", "2 days"→"2 يوم", keep "3D"/"3x" as-is), register in `data/phones-ar/index.ts`, add `data/availability.ts` entry ONLY from an opened country page whose URL matches the host patterns (Tecno: `tecno.com/eg/...` works; bare `eg.infinixmobility.com` does NOT), `node scripts/sync-registry.mjs`, `npm run changelog`, `npm run validate`.
- New spec `group`/`label` strings must already exist in `lib/i18n-ar.ts` (can't edit lib/) — reuse existing ones like group "Connectivity" + label "Network and wireless".
- Factor `measure` values must fit each rubric: numeric factors take numbers (no telephoto = 1, no ultra-wide = 0); levels factors take enum values; unknown = `measure: null, sourceId: null, date: null` + note ("Data pending"). "None"/"none" strings FAIL validation.
- Commit per phone: `git -c user.name=AdamElbortokally -c user.email=347063145+AdamElbortokally@users.noreply.github.com commit -m "Add <phone> (batch B5)"` with trailers `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_014iz1xd1BWyqWwpriULMLQf` (see `git log` for exact format).
- Arabic checker: run `node --experimental-strip-types --no-warnings -e` snippet (see history) to list missing keys, or read validate output.
- End of batch: `npm run changelog`, `npm run build:noprices` (must exit 0), `git checkout -- data/fx.ts data/prices.ts data/price-history.ts`, final commit.
- Helper: `/tmp/b5/render.sh <url> <outfile>` renders JS pages via headless Chrome (Tecno/Infinix NUXT pages need it). Research dumps in `/tmp/b5/*.txt`.
- GSMArena still 429 — keep backing off; use nanoreview/yugatech/notebookcheck/prophotos/pinoytechnoguide/justmobile instead.

## Second pass: phones 6-10 (all committed and validating; Tecno Saudi Arabia official pages)

Swaps: the starting list (Camon 40 Premier/Pro, Spark 30 Pro, itel S25, Motorola Edge 60 Pro, Razr 60 Ultra) is stale. Tecno Saudi Arabia (`tecno.com/sa-en/`) currently lists Pova 8 Pro 5G, Pova 8 5G, Pova Curve 2 5G, Pova Slim 5G, Spark 50 5G, Spark 50s 5G, Camon 50 Ultra 5G; those not in Basis were added. Spark 50s 5G (spec page identical to Spark 50 5G) was left out as a near-duplicate. itel (no EG/SA page found; `itel-life.com/eg/` 404) and Motorola (Saudi pages list moto g86/g57 power/edge 70 fusion/edge 70 but the fetched pages carry marketing text and no spec table or release source) were not added. Draft `_pova-8-pro-5g.ts` replaced by `tecno-pova-8-pro-5g.ts` (slug prefixed `tecno-` like other Tecno files). Every Tecno SA spec page below was fetched with curl on 2026-12-20; Tecno EG redirects to its home page for these models (not sold there) and was not used. Each phone has an availability entry for `sa` from its opened SA product page.

6. `tecno-pova-8-pro-5g` — tecno.com/sa-en specs page (Dimensity 7400 Ultimate, 6.78" 144Hz, 189 g, 6500mAh, 45W, 50MP OIS + 8MP UW, base 256GB + 16GB (8+8)); product page (IP69K/69/68/66, 5000mm2 vapor chamber, "2-generation Android updates and 3 years of security patches", AnTuTu 1,010,744 Tecno figure); fonearena.com/blog/489731 (India launch 18 Aug 2026, sale 21 Aug, Rs 49,999/54,999). Pending: sensor size, video (FoneArena contradicts itself on 2K/4K), cameras tests, GPU/CPU/stability, endurance, eSIM, satellite, wireless, peak brightness (4,500 nits = not comparable), US price.
7. `tecno-pova-slim-5g` — SA specs + product pages (5.95 mm, 5160mAh, 45W, 144Hz AMOLED, IP64, vapor chamber + graphite); gadgets.beebom.com launch report (India 4 Sep 2025, sale 8 Sep, Rs 19,999, 156 g); notebookcheck.net Tecno Slim 5G review (158 g, Geekbench 6 multi 1,983, Wild Life Extreme 372, Wild Life stress 99.5%, 2K30 max video, no eSIM, 2 yrs security patches). Pending: sensor size, 4K (review only), updates (not official), endurance (Notebookcheck's own Wi-Fi test is not GSMArena's), eSIM, price. Uncertain: Notebookcheck tested the "Tecno Slim 5G" (page says Pova Slim 5G in Asia).
8. `tecno-pova-curve-2-5g` — SA specs page (Dimensity 7100, 8000mAh, 45W, 144Hz, 162.7x77.2x7.42 mm; product page was JS-only); fonearena.com/blog/475424 (India launch 13 Feb 2026, sale 20 Feb, Rs 27,999/29,999, 195 g, IP64, 2K30, 2 OS upgrades). Pending: cooling, sensor, 4K, updates, tests, price. IP64 and weight rest on FoneArena only.
9. `tecno-spark-50-5g` — SA specs + product pages (Dimensity 6400 5G+, 6500mAh, 45W, 120Hz 720p, IP64, 50MP single camera); gadgets.beebom.com Spark 50 5G report (India 27 Mar 2026, sale 3 Apr, Rs 16,999/18,999). Pending: weight, video, updates, tests, eSIM, peak brightness, price.
10. `tecno-pova-8-5g` — SA specs page (Dimensity 7100, 6.76" 144Hz 2344x1080, 165.6x78.4x8.8 mm, 225 g, 8000mAh, 45W, 50MP AF); ubergizmo.com/2026/06/tecno-pova-8-5g (launch report 11 Jun 2026, Rs 29,999/31,999, IP64, microSD). Release month only (2026-06); sale date not found. Pending: cooling, sensor, video, updates, tests, eSIM, peak (only 950 nits HBM listed), price.

Evidence counts are computed by the build (see Basis scores); all five have mostly Official specification factors and the rest Data pending, so several areas are thin or provisional. Notes: factor values from FoneArena/Ubergizmo (IP rating) are labelled Manufacturer claim and are repeated by those outlets, not read on Tecno pages. A web-search summarizer was used to find these pages, but every cited URL was opened and read directly or through WebFetch.
