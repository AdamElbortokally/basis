# Scoring and Find My Phone audit, November 2026

Adam said the overall scores and the Find My Phone selector "feel inaccurate". This audit looks for where they diverge from real-world quality. All numbers come from the real code and data on 45 phones (run on 2026-11-04). Nothing here changes a rubric weight, anchor or policy; those are listed as decisions for Adam.

**Headline.** The arithmetic is correct: an independent re-implementation (weighted mean, sustained-performance cap, `classBest` anchors, 60% coverage rule, overall rule) matched `scorePhone` on all 45 phones, on both the market and the class scale (720 group checks plus the overalls, 0 differences). Factor values also match their `measure`. The "inaccurate" feeling comes from *what is measured and how gaps are handled*, not from maths errors. Four genuine code defects were found and fixed in this PR (section B).

Type key: **Bug** = code defect, safe to fix. **Policy** = a choice about the model; needs Adam.

## A. Findings, ranked

### 1. The price-class scale makes cheap phones look excellent on their own pages (High, Policy)

Phone pages and cards use the class scale; compare, Find My Phone and Ask Basis use the market scale. The same phone therefore carries two different numbers, and the one visitors see first is the flattering one.

| Phone | Overall, market scale | Overall, page (class) scale |
|---|---|---|
| Redmi Note 15 5G ($334) | 3.1 | **7.1** |
| realme 16 Pro+ | 5.1 | **7.7** |
| vivo V70 | 4.8 | 7.2 |
| Pixel 10a ($499) | 4.3 | 6.5 |
| Galaxy A27 ($350) | 2.7 | 6.0 |
| Galaxy S26 ($900) | 6.5 | 6.8 |

A $334 phone shows 7.1 beside an $900 Galaxy S26 at 6.8 and a OnePlus 15 at 8.7. Visitors who read "7.1" as "nearly as good as a flagship" are misled, which is probably the largest single source of the "not faithful" impression. Classes are never labelled in the UI, so there is no hint that the number is relative.
**Proposed fix:** show both numbers (for example "7.1 for its price, 3.1 overall"), or label the class number "for its price". No rank changes (ranking already uses the market scale); only what is displayed changes.

### 2. "Value" measures cheapness, not value (High, Policy)

`Value` is the launch price alone ($200 = 10, $1,600 = 0). Across the 29 phones with both an overall score and a price, Value correlates with the overall score at **r = -0.88**: a better phone almost always gets a worse Value score.

- Value ranking today: Moto G 2026 10.0, Galaxy A17 5G 10.0 (overall 2.0), Redmi Note 15 5G 9.0 (overall 3.1), Galaxy A27 8.9 (overall 2.7).
- OnePlus 15 (overall 8.5, $900) gets Value 5.0; Galaxy S26 Ultra (overall 8.0) gets 2.1.

`localValueRanking` in `lib/scoring.ts` already uses overall ÷ price, which is better, but a plain ratio still puts the A17 (2.0 for $200, 1.00 per $100) first and the OnePlus 15 second (0.94). A fair "value" needs something like "score above what the price class predicts". **Proposed fix:** rename the group "Price" (honest and zero-risk) and build a separate relative "Value for money" measure. Rank effect: every "cheap" search changes; needs design.

### 3. Pending evidence is dropped, not estimated, so phones are judged on different questions (High, Policy)

The code says so plainly (`lib/scoring.ts` header), but the effect is large. Replacing every pending factor with the median rating of phones that have it, ranks move like this:

| Group | Phone | Today | Pending factor imputed |
|---|---|---|---|
| Photography | Galaxy S26 Ultra | 9.3, rank 2 | 8.2, **rank 8** |
| Photography | Galaxy S25 Ultra | 9.0, rank 4 | 7.9, rank 11 |
| Photography | Pixel 10a | 3.1, rank 29 | 3.1, **rank 42** (others rise) |
| Gaming | OnePlus 15 | 9.6, **rank 1** | 7.1, rank 4 (sustained performance is pending) |
| Battery | iPhone 18 Pro Max | 8.7, rank 6 | 7.0, **rank 14** (capacity and wired charging pending) |
| Productivity | Pixel 11 Pro Fold | 8.9, rank 3 | 8.0, rank 12 |

Why it matters:
- Only **11 of 45** phones have the DXOMARK camera score, the single most informative photography factor (35% weight). The other 34 are scored on three spec-sheet proxies (sensor size, telephoto, ultra-wide). The proxies disagree with DXOMARK in both directions: Galaxy S26 Ultra gets 10.0 from proxies and 9.3 with DXOMARK; Pixel 10a gets 1.6 from proxies and 3.1 with DXOMARK. So photography ranks mix two different measuring sticks.
- A single-camera phone is scored 0 for the missing lenses: iPhone 17e photography 0.3 (sensor 0.9, no telephoto 0, no ultra-wide 0), though its camera is well regarded and DXOMARK is pending. Moto G 2026 0.1.
- The rule "pending is excluded" favours phones whose *weak* factors are the pending ones. Xiaomi 17 Ultra scores 10.0 productivity because its software-support factor ("no written commitment found") is dropped, while a phone with a 3-year commitment would be marked down.
**Proposed fix (needs a decision):** (a) leave as is but show "scored on 3 of 4 factors" beside every group number; (b) require the independent-score factor for the top-line photography/video number; (c) impute at the median and mark as estimated. Rank effect of (c) is the table above.

### 4. The 60% coverage cliff makes near-identical phones rank wildly differently (High, Policy)

A group at 60% coverage is fully trusted; at 35% it counts as **0** in Find My Phone.
- Galaxy S26 (video 8.8 at 70% coverage) vs Galaxy S26 Plus (video 5.0 at 35%): same camera features, but a "video" search gives the S26 about 88% fit and the S26 Plus 0 for that priority.
- Eight phones (Galaxy S26 FE, S26 Plus, Z Fold8, Honor 600 and 600 Pro, vivo V70 FE, Tecno Camon 50 Ultra, Moto G 2026) have **no overall score at all**, almost entirely because one yes/no factor (`pro-video-formats`) is pending, which pushes video under 60%. Pixel 11 Pro Fold has no overall because gaming is at 15% coverage.
**Proposed fix:** mostly data work (read the full spec sheets to resolve `pro-video-formats` with Confirmed absent where the sheet is silent). A policy option is a soft ramp instead of a cliff, for example weight × coverage in the matcher.

### 5. Many group scores rest on only two factors (Medium, Policy)

Confident (≥60%) groups resting on **fewer than 3 evidenced factors**: video **28 of 37**, travel 10 of 44, battery 5 of 44 (all five iPhones), photography/gaming/productivity 0.
Examples: iPhone 18 Pro Max video 10.0 comes from 4K120 and log+RAW only (DXOMARK video pending), above Galaxy S26 Ultra's 9.2 with DXOMARK. Battery for the iPhones is wireless charging plus endurance only (Apple does not publish capacity or wired wattage). **Proposed fix:** show a "2 of 3 factors" chip; or require ≥3 evidenced factors for rank-bearing scores (would remove 28 phones from video rankings, so it is a big policy move).

### 6. The overall score ignores much of what makes a phone good (Medium, Policy)

The overall is an equal-weight mean of five groups (photography, video, gaming, productivity, battery): camera work is 40% of it, gaming 20%, and travel, value and AI are not in it. Not scored at all: display quality and measured brightness (already in `specs` for some phones, for example the Galaxy A27 800 nits), IP rating, speakers, build, real charging time in minutes, camera consistency, haptics. "Productivity" is mostly RAM, storage, display size, CPU and update years, none of which is about doing work.
**Proposed fix:** add a Display and a Durability group from facts already in `specs` (brightness, IP rating); let the overall weight groups (or be a mean of 6-7). Effect on ranks not computed because the data is not structured yet.

### 7. Factors overlap, and several saturate (Medium, Policy)

- Battery capacity and measured endurance are correlated at r = 0.78 (39 phones) and both are in Battery (25% + 50%); endurance is *also* 35% of Travel. A 9,210mAh Redmi Note 17 Pro Max gets 10 on capacity, endurance and charging.
- Display size rates 9.5 or more on 14 of 45 phones and carries 20% of Productivity, so a larger screen directly raises the work score (the Z Flip8 scores 8.5 productivity vs 7.7 for the Galaxy S26).
- Software support rates 10 for 14 of the 25 phones that have it; eSIM 10 for 24 of 40; satellite 0 for 26 of 39 (and is 30% of Travel, so any phone without it loses up to 3 points).
- Wired charging is linear from 10W to 100W: 25W rates 1.7, 45W 3.9, 67W 6.3, and 100W and 120W phones tie at 10 although a 120W phone may charge no faster in practice.
- Sensor size is linear in the "1/x" inch-type, not in area, so 1/1.3" vs 1/1.56" differ by 2 points while the true area gap is 44%.
**Proposed fix:** all policy; at minimum drop the Travel dependence on endurance or note it, and consider a log scale for charging and an area scale for sensors.

### 8. Asking for "cheap" returns expensive phones (Medium, Policy)

Plain-language input is turned into weights, and "Value" gets one weight against up to five all-rounder priorities:
- "cheapest decent phone" -> value 3 + five priorities at 2 -> **OnePlus 15 ($899.99) first**, fit 77%.
- "battery first, cheap" -> Redmi Note 17 Pro Max ($494) first, Moto G 2026 ($199.99) second, then OnePlus 15 fourth.
- "I need AI features" -> all 45 phones at 0% (no AI evidence anywhere); the order is just the data-file order.
**Proposed fix:** when value is the dominant ask ("cheapest", "cheap"), treat price as a sort/filter rather than a 1-in-13 weight; show an empty-state for AI queries instead of 45 zero results.

### 9. Eight phones vanish from every price-limited search (Medium, Policy/data)

Phones without a US launch price (Galaxy A07, Infinix Note 60 Pro, Tecno Camon 50 Ultra, realme 16 Pro+, vivo V70, vivo V70 FE, OPPO Find X10 and X10 Pro Max) are removed by any USD or EGP budget unless an official local price is tracked, and local prices exist for only 14 phones. These are exactly the Egypt-market budget phones the site is for. The reason is shown ("no US launch price to check against your budget"), so it is not silent, but it still hides 18% of the catalogue.
- "student, under $400" returns 4 phones; "under 15,000 EGP" returns 2; "under 10,000 EGP" returns **0**.
**Proposed fix:** where an official local launch price exists in `pricing.note` or price sources, store it as structured data and convert; show price-less phones in a separate "price unknown" group instead of dropping them.

### 10. The matcher scores on the market scale, so budget searches show tiny fits (Low, Policy)

"Gaming under 20,000 EGP": best fit 22%, then 21%, 16%, 10%. Within a narrow budget every phone looks bad because they are rated against flagships. Not wrong, but it reads as "nothing suits you". **Proposed fix:** when a budget filter is active, show fit relative to the best in the result set, or class-scale scores.

### 11. Smaller notes (Low)

- `lib/understand.ts` hard-codes EGP at 55.25/$ ("October 2026") while `data/fx.ts` holds a dated 55.96. The tests assume 55.25 (543, 145, 271). Mechanical to unify, but the tests must then derive their figures from the rate. Not changed here.
- "something like a Pixel" still becomes a Google-only filter (genuinely ambiguous: it may mean "I have one"). Not changed.
- Matcher: a phone with only out-of-stock local listings is still budget-checked against that price.

## B. Bugs fixed in this PR (no score changes)

| # | Defect | Before | After |
|---|---|---|---|
| B1 | `parseBudget` read spec numbers with units as dollars | "light phone under 190g, good camera" set a $190 budget and returned **0 of 45** phones; same for "under 200 grams", "around 120hz", "up to 108MP", "max 100W" | no budget is invented when a non-currency unit follows the number; "N g" now sets the weight limit |
| B2 | "iPhone-like experience but Android" gave **iPhones only** | brand filter Apple-only | "X-like" is never a brand filter; an explicit "Android" always excludes iPhones |
| B3 | Matcher text said a priority without evidence is "excluded from the fit"; the code counts it as 0 | contradicted `AnswerCard` | text matches the code (English and Arabic) |
| B4 | Matcher ranks tie-broke on the *rounded* fit, so equal-looking percentages fell back to file order (OPPO Find X10 and X10 Pro Max at 95%/95%) | order by registry | order by the unrounded fit, then coverage, then slug |

None of these four changes any score, rank on a phone page or the advisor, so `npm run changelog` and the advisor `_lib/` copy were not needed.

## C. Method

- Scores for all 45 phones, on both scales, recomputed independently and diffed: 0 differences.
- 31 Find My Phone and plain-language scenarios run through `understand()` and `matchPhones()` (student, photographer, gamer, Egypt budget, battery-first, traveller, brand switches, size and weight asks, AI, "money is no object").
- Imputation counterfactual: each pending factor replaced by the median rating among phones that have it (market scale).
- Scripts lived in the session scratchpad, not in the repo.
