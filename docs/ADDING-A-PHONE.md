# Adding a phone to Basis

Adding a phone is a data-only task:

1. `npm run new-phone -- "Samsung" "Galaxy S27 Ultra"` creates a draft, `data/phones/_galaxy-s27-ultra.ts`, with every factor set to Data pending. Drafts (files starting with `_`) are never published.
2. Fill it in from sources (rules below). Leave anything you can't source as Data pending.
3. Rename it without the underscore (`galaxy-s27-ultra.ts`), run `npm run changelog` (logs the new phone on `/changes/`; see `UPDATING.md`), then `npm run build`.

That's all. The registry (`data/phones/index.ts`) is regenerated before every build, so the phone page, the library, a comparison with every other phone, Find My Phone and the sitemap all appear automatically. The build refuses a phone that still has `TODO`, a placeholder date, a missing source or an unreleased date.

## Data rules (non-negotiable)

- Never invent a spec, benchmark, battery test, temperature, price, release date, update guarantee or URL.
- Only released phones. `identity.released` must be a past date backed by `releaseSourceId`.
- Only phones on sale outside China. A phone sold only in China (for example the OnePlus 16 in December 2026) waits until it launches in at least one other market, then goes in scoring that model. A China launch first is fine; the China model can be noted in `variants`. Decided by Adam on 12 Dec 2026: nobody in Egypt or Saudi Arabia can buy a China-only phone, and its price and evidence are usually too thin to score.
- Research order: the manufacturer's own pages first, then GSMArena, PhoneArena, Notebookcheck, NanoReview, DXOMARK.
- Every URL in `sources` must be one you actually opened and confirmed contains the figure. If you can't confirm a link, set `status: "unavailable"`, `url: null` and explain in `note`. Factors citing an unavailable source are excluded from scoring automatically.
- If sources or regions disagree (battery capacity by region is common), put the scored figure in `value`/`measure` (the lower figure for capacity), add the other in `variants`, and say which one is scored in `note`.
- Scores are never typed. They are computed from `factors` using `lib/rubrics.ts`.

## Evidence types

| Evidence | Use when | `reportedBy` |
|---|---|---|
| `Official specification` | The manufacturer's spec sheet / product page states it as a fact (sensor size, mAh, Hz, RAM, price). | `manufacturer` |
| `Manufacturer claim` | The manufacturer asserts a performance or feature benefit (e.g. "vapor chamber", "up to X hours", update promises from press releases). | `manufacturer` |
| `Independent measurement` | A third party measured it (GSMArena battery test, Notebookcheck 3DMark/Geekbench, DXOMARK). Source publisher must not be the brand. | `independent` |
| `Independent report` | **Only for `main-sensor-size`.** The manufacturer doesn't print the sensor size, but a full independent review (GSMArena, Notebookcheck review text — not a spec-database page) names the sensor and its size. | `independent` |
| `Confirmed absent` | **Only for yes/no features** (`satellite-messaging`, `wireless-charging`, `pro-video-formats`, `esim-support`; the rubric defines an `absent` measure for them). The manufacturer's **full official spec sheet** (opened, not recalled) has the section that would list the feature (charging, video, SIM/connectivity) and the feature is not in it. Scores the rubric's own "none" level and counts as evidence. Needs `measure` = that level, a verified manufacturer `sourceId`, a full `YYYY-MM-DD` date and a `note` naming the sections read. Never for a measurement. If the page is thin, blocked or JS-only, or a third party reports the feature, keep it `Data pending`. | `manufacturer` |
| `Basis analysis` | Basis's own interpretation. Rarely used in factors. | `basis` |
| `Data pending` | Not available or not verifiable. `measure: null`, `sourceId: null`, `date: null`. Use `note` to say why (e.g. "Apple does not publish capacity; GSMArena lists 4,252mAh from regulatory filings — not scored"). | `none` |

A figure that only appears in a third-party **spec database** (not the manufacturer, not a test) is **not** an official spec and **not** a measurement → `Data pending`. Put the figure in `data/reported.ts` (site, link, date read): the phone page shows it as “not verified” and `npm run test:reported` keeps it out of every score. Delete that line when the factor gets real evidence, and never add a figure the manufacturer's own page contradicts.

## Factor keys and `measure` formats

| Key | measure |
|---|---|
| `main-sensor-size` | decimal inch-type: 1/1.28" → `0.781`, 1/1.3" → `0.769`, 1" → `1.0` |
| `telephoto-optical-zoom` | longest **native** optical zoom vs main, number (e.g. `5`). Not "optical-quality" crops. |
| `ultrawide-resolution` | MP number |
| `independent-camera-score` | DXOMARK Camera overall points |
| `max-4k-framerate` | fps number (e.g. `120`) |
| `pro-video-formats` | `"none"` / `"log"` / `"log-and-raw"` |
| `independent-video-score` | DXOMARK Camera video sub-score |
| `display-refresh-rate` | Hz number |
| `cooling-design` | `"graphite"` / `"vapor-chamber"` (Manufacturer claim) |
| `gpu-benchmark` | 3DMark Wild Life Extreme (unlimited / offscreen if both) points |
| `sustained-performance` | 3DMark Wild Life Extreme Stress Test stability % |
| `display-size` | inches number |
| `ram` | GB of the base model |
| `base-storage` | GB of the base model |
| `software-support-years` | years of OS+security updates committed in writing by the manufacturer |
| `cpu-benchmark` | Geekbench 6 multi-core points |
| `battery-capacity` | mAh (rated/typical as published) |
| `wired-charging` | W |
| `wireless-charging` | W |
| `independent-endurance` | GSMArena Active Use Score in hours (e.g. 15h 32m → `15.53`) |
| `esim-support` | `"physical-only"` / `"esim-only"` / `"physical-and-esim"` — score the most restrictive version sold in Egypt or Saudi Arabia (the maker's own page for that country). If neither is known, score the most restrictive version confirmed in another country (US, UK, India and so on) and say so in the note. Never score a version sold in China. Decided by Adam on 31 Dec 2026 |
| `satellite-messaging` | `"none"` / `"emergency-only"` / `"messaging"` |
| `launch-price-usd` | USD number; must equal `pricing.launchPriceUSD`. If there was no US launch, use the brand's official launch price in another currency (press release or official launch page — never a store price), convert it, fill `pricing.converted` (`amount`, `currency`, `perUSD`, `asOf`) and say "converted" in `pricing.display` and the factor `value`. The build checks the arithmetic. **A UK price has 20% VAT in it:** add `tax: { rate: 20, url: "https://www.gov.uk/vat-rates", checked: "YYYY-MM-DD" }` to `pricing.converted`, make the dollars `amount / 1.2 / perUSD`, and end `display` and the factor value with "without the 20% UK tax" (`lib/converted.ts`; `npm run validate` fails otherwise). **A UAE price has 5% VAT in it:** the same with `rate: 5`, the address in `lib/converted.ts`, `amount / 1.05 / perUSD` and "without the 5% UAE tax". Other countries are converted as announced and must not carry a `tax`. |

## Writing the analysis text

`useCases`, `strengths`, `weaknesses` and `verdict` are Basis analysis. They may only restate or reason from facts that appear in this file's specs/factors. If a test is pending, say so ("long-session thermals are not yet independently measured") rather than implying a result.

## Arabic text (`data/phones-ar/<slug>.ts`)

The site is also published in Arabic under `/ar/`. Each phone has an Arabic file that maps every English sentence of its write-up (specs values, factor values and notes, regional notes, pricing text, use cases, strengths, weaknesses, verdict) to Arabic, keyed by the exact English text. Scores, measures, sources and dates always come from the English file, so a translation can never change a score.

- Add `data/phones-ar/<slug>.ts` for every new phone and register it in `data/phones-ar/index.ts`.
- When you edit an English sentence, its old translation stops matching, and the Arabic page shows the new English until you add the Arabic. Translate edited sentences in the same PR.
- Keep every number exactly as in the English, in Western digits (0–9). `scripts/check-i18n.ts` (part of `npm run validate`) fails the build when a translation changes or drops a figure.
- Missing translations are a build **warning** that names the phone and how many sentences are untranslated. Don't leave them for long: the Arabic page then shows a "parts of this write-up are in English" notice.
- Keep brand, product, chip, test and store names in Latin script (Galaxy S26, Snapdragon, GSMArena, Wild Life Extreme). Keep units such as mAh, W, Hz, GB, MP and fps; write inches as بوصة and grams as غ.

New UI text in code goes through `t(locale, "English")` (or `msg("English")` for constants) and needs an entry in `lib/i18n-ar.ts`; `node --experimental-strip-types scripts/i18n-keys.ts --list` lists what is missing.

## SEO

The phone's page title and description are generated from the data (`lib/seo.ts`), so there is nothing to type, but the verdict headline becomes the meta description: make it specific and unique to this phone (the build fails on duplicates). Run `npm run validate`; `scripts/check-seo.ts` checks titles and descriptions for the new phone in both languages. See "SEO" in `docs/UPDATING.md`.

## Availability in Egypt and Saudi Arabia

`data/availability.ts` records whether each phone is officially sold in Egypt (`eg`) and Saudi Arabia (`sa`). A phone with no entry is "unknown", which is not "not sold". Use "official" only for a tracked store page in `data/price-sources.ts` (then the entry must match it) or a product page you opened on the brand's own country site (URL and date required). Use "not-sold" only when the brand's country site was opened, lists its range and clearly lacks the model (say so in `note`), and "grey-import" only with a cited source. `scripts/validate.ts` enforces the shape. Re-open the pages when reviewing a phone.


## Local buying card (warranty, storage, SIM, box)

The "Buying it in Egypt and Saudi Arabia" card on a phone page reads two files:

- `data/warranty.ts`, per brand and country. Open the brand's own warranty page for that country and copy each term as a whole number of months, with its part (phone, battery, charger, accessories). If the page attaches a condition (for example "only when bought on the brand's online store"), keep it as `condition`; never shorten a conditional term into a plain one. A term that applies only to some models goes in `note` and the country stays pending until it is clear which Basis phones it covers. Consumer-law pages are not a brand warranty.
- `data/local-buy.ts`, per phone and country: storage options, physical SIM slots, eSIM, charger and cable in the box, each with the official country page it came from and the day it was opened. Never copy a fact from another country's page, a global page, or a shared page where you can't tell which model a line belongs to.

Whether the phone is officially sold stays in `data/availability.ts`. Anything missing shows as Data pending. `npm run validate` checks the shape; `npm run test:localbuy` tests the checks.

## Launch intake (day-one drafts)

`npm run new-phone -- "Brand" "Model" "https://official-spec-page"` opens the page and refuses it unless the model's name and at least one spec figure are on it (generic shells and redirects fail). It pre-fills only figures that appear exactly one way on the page (battery, wired and wireless charging, refresh rate, RAM, storage, display size, IP rating, peak brightness under 4,500 nits), each with the matched sentence in its `note` and the page as source `official-spec-page`. Anything ambiguous or missing stays Data pending, and the report says which. The draft stays unpublished (`_` prefix). Everything the script fills must still be checked by hand against the page before renaming. It never fills release date, price, tests, eSIM, use cases or the verdict. Pages that build their specs with scripts or block bots may give nothing; use the brand's full-specifications page instead.
