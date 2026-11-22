# Scoring method v2, November 2026

This document records every change in the scoring v2 pull request, why it was made, and what it did to the 45 phones. It acts on `docs/SCORING-AUDIT-2026-11.md`. Adam delegated the policy decisions; each one is justified here so it can be reviewed and reversed independently. Every change is its own commit, and each commit's rank table is below.

Rules that did not move: nothing is invented, scores are computed only in `lib/scoring.ts` from `lib/rubrics.ts`, no validation was weakened, no pending figure was filled in. The 45 phone files were not touched.

In the tables, "v2.N" means the scores after commit N of the six (so v2.2 is after Value, v2.3 after the anchors and weights).

Rank tables list all 45 phones. "Rank" counts only phones with a solid overall score (every use case at 60% evidence or more), so a phone with no overall shows "-". Ties share a rank.

## 1. One canonical scale

**Problem (audit finding 1).** Phone pages, cards and the library used the price-class scale; Compare, Best, Find my phone and Ask Basis used the whole-market scale. Redmi Note 15 5G read 7.1 on its page and 3.1 in a comparison.

**Decision.** The headline overall and area scores on every surface are the whole-market numbers. The class idea survives only as a second line on a phone page: "Among phones at its price: X/10, rank N of M", computed by `classStanding()` in `lib/scoring.ts`. X is the class-scale overall; N ranks that number among the phones in the same class that have an overall score.

**Why this and not "show both equally".** The first number a visitor reads is the one they remember. A budget phone flattered to 7.1 sits beside an $900 flagship at 6.8, which says something false. The class read is still useful ("best of its price"), so it is kept, but below the headline and in words that say what it is.

**What changed in code.** `PhoneView`, `PhoneCardView`, `PhoneLibrary`, `ShortlistView`, `Matcher`, `BestView`, the share card and the changelog state all call `scorePhone(p)` (market). `compare()` no longer switches scale when two phones share a class, and the "different price ranges" notice is gone. `scaleLabel` has one wording. `bestInClassSlugs` still picks the best phone per class but ranks on the market overall. A test now fails if any source file other than `lib/scoring.ts` scores on the class scale.

**Effect.** No score on the market scale moved. What moved is what pages show: the class-scale number is replaced by the market number. Rank is by the number that was displayed on the phone page before (class) against the number shown now (market).

#### Stage 1: overall shown on the phone page, class scale to market scale

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | page (class) | page (market) | Rank page (class) | Rank page (market) | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 8.9 | 8.9 | 1 | 1 | 0 |
| oneplus-15 | 899.99 | 8.7 | 8.5 | 2 | 2 | 0 |
| oppo-find-x10-pro-max | n/a | 8.4 | 8.4 | 3 | 3 | 0 |
| iphone-18-pro-max | 1299 | 8.4 | 8.4 | 3 | 3 | 0 |
| iphone-17-pro-max | 1199 | 8.1 | 8.1 | 5 | 5 | 0 |
| galaxy-s26-ultra | 1299.99 | 8.0 | 8.0 | 6 | 6 | 0 |
| iphone-18-pro | 1199 | 7.8 | 7.8 | 9 | 7 | +2 |
| oppo-find-x10 | n/a | 8.0 | 7.7 | 6 | 8 | -2 |
| xiaomi-17t-pro | 1071 | 7.9 | 7.6 | 8 | 9 | -1 |
| iphone-17-pro | 1099 | 7.8 | 7.6 | 9 | 9 | 0 |
| galaxy-s25-ultra | 1299.99 | 7.4 | 7.4 | 12 | 11 | +1 |
| pixel-11-pro-xl | 1299 | 6.7 | 6.7 | 16 | 12 | +4 |
| galaxy-s26 | 899.99 | 6.8 | 6.5 | 15 | 13 | +2 |
| xiaomi-17t | 870 | 6.4 | 6.2 | 18 | 14 | +4 |
| pixel-10-pro-xl | 1199 | 6.2 | 6.2 | 20 | 14 | +6 |
| pixel-11-pro | 1099 | 6.3 | 6.0 | 19 | 16 | +3 |
| oppo-reno16-pro | 1210 | 5.9 | 5.9 | 23 | 17 | +6 |
| pixel-11 | 899 | 6.0 | 5.8 | 21 | 18 | +3 |
| pixel-10-pro | 999 | 5.8 | 5.5 | 24 | 19 | +5 |
| realme-16-pro-plus | n/a | 7.7 | 5.1 | 11 | 20 | -9 |
| galaxy-z-flip8 | 1199.99 | 4.8 | 4.8 | 32 | 21 | +11 |
| oppo-reno16 | 941 | 4.9 | 4.8 | 31 | 21 | +10 |
| vivo-v70 | n/a | 7.2 | 4.8 | 13 | 21 | -8 |
| pixel-10a | 499 | 6.5 | 4.3 | 17 | 24 | -7 |
| iphone-17e | 599 | 5.8 | 4.2 | 24 | 25 | -1 |
| redmi-note-17-pro-max | 494 | 5.6 | 4.1 | 27 | 26 | +1 |
| redmi-note-15-pro-plus | 575 | 5.8 | 4.0 | 24 | 27 | -3 |
| infinix-note-60-pro | n/a | 5.5 | 3.9 | 28 | 28 | 0 |
| redmi-note-15-pro-5g | 468 | 5.5 | 3.7 | 28 | 29 | -1 |
| galaxy-a57 | 549.99 | 5.5 | 3.6 | 28 | 30 | -2 |
| galaxy-a37 | 449.99 | 4.7 | 3.2 | 33 | 31 | +2 |
| redmi-note-15-5g | 334 | 7.1 | 3.1 | 14 | 32 | -18 |
| galaxy-a27 | 349.99 | 6.0 | 2.7 | 21 | 33 | -12 |
| galaxy-a07 | n/a | 2.8 | 2.1 | 35 | 34 | +1 |
| galaxy-a17-5g | 199.99 | 3.3 | 2.0 | 34 | 35 | -1 |
| galaxy-s26-fe | 699.99 | n/a | n/a | - | - |  |
| pixel-11-pro-fold | 1899 | n/a | n/a | - | - |  |
| galaxy-z-fold8 | 1899.99 | n/a | n/a | - | - |  |
| honor-600 | 749 | n/a | n/a | - | - |  |
| honor-600-pro | 1226 | n/a | n/a | - | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | n/a | n/a | - | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | n/a | n/a | - | - |  |

Biggest rank moves: redmi-note-15-5g 14->32, galaxy-a27 21->33, galaxy-z-flip8 32->21, oppo-reno16 31->21, realme-16-pro-plus 11->20.

## 2. Value is not cheapness

**Problem (audit finding 2).** Value was the launch price alone ($200 = 10, $1,600 = 0). Across the 29 phones with both a price and an overall score it correlated with the overall at r = -0.88: a better phone almost always got a worse Value. OnePlus 15 (overall 8.5, $900) got 5.0 and Galaxy A17 5G (overall 2.0, $200) got 10.0.

**Decision.** Value = how much more (or less) a phone delivers than its price typically buys.

```
expected(price) = a + b · ln(price)       least squares through every priced phone with a solid overall score
Value           = 5 + 2 × (overall − expected(price)), clamped to 0–10          5 = fair
```

- The line is fitted in `lib/scoring.ts` at every build from the Basis data (29 phones today: `expected = -16.54 + 3.32·ln(price)`, so $200 is expected to score 1.0, $500 4.1, $900 6.1, $1,300 7.3, $1,750 8.3). The slope is held at zero or above, so a dearer phone is never expected to score lower.
- Each phone is judged against the line fitted without itself (leave-one-out). Otherwise a flagship at $1,750 would pull the line towards its own score and look "fair".
- The scale (2 Value points per overall point, so +-2.5 overall points reach 0 or 10) is the only hand-set number. I chose 2 because the leave-one-out residuals have a standard deviation of 1.0 overall point (range -2.35 to +2.53): one standard deviation is then 2 Value points, most phones land between 3 and 7, and only a true outlier reaches 0 or 10 (OnePlus 15 at +2.53 is the only 10). It is a documented constant, not a score.
- A phone with no US launch price, or with no solid overall score, has Value pending. This is the rule you asked for; it removes Value from 8 phones that previously showed a cheapness figure but cannot be judged (Galaxy S26 FE, Honor 600 and 600 Pro, Nothing Phone 4a Pro, Moto G 2026, Galaxy S26 Plus, Pixel 11 Pro Fold, Z Fold8).
- `registerMarket(phones)` hands the catalogue to `lib/scoring.ts`, which stays free of data imports (the advisor copy depends on that). `data/phones/index.ts` calls it, so every consumer of the phone list has it; asking for Value without a registered market throws instead of quietly returning "pending". A test pins both.
- `launch-price-usd` keeps its evidence and sources, but its rubric kind is now `relative` (it cannot be rated by a formula of its own). Validation still requires a positive number.
- Local-price ranking (`localValueRanking`, "Best by budget"): same Value, at the cheapest in-stock official price converted to dollars with the dated rate in `data/fx.ts`. The old "overall per 10,000 EGP" ratio is gone (it put a $200 phone with a 2.0 first).
- Value is excluded from the changelog snapshot (it needs the whole catalogue; adding a phone moves every Value a little, with no evidence or rubric change behind it). It is tested instead.

**Is the new order more faithful?** Yes, on the property that matters: it no longer runs against quality. r(Value, overall) went from -0.88 to +0.46 and r(Value, ln price) from close to -1 (cheapness is a straight function of price) to -0.03. The top of the new list is OnePlus 15 (10.0): a $900 phone with overall 8.5 where $900 usually buys 6.1. That is exactly the "flagship performance at a mid price" a buyer means by value. iPhone 18 Pro Max (7.4), iPhone 17 Pro Max (7.3) and Xiaomi 17T Pro (7.0) follow because their overall scores sit well above their price line. Phones that fall are those that cost like a flagship but score like a mid-ranger: Galaxy Z Flip8 (0.3: $1,200 for an overall 4.8 where $1,200 buys 7.0, the foldable premium is a form-factor choice the score does not credit), OPPO Reno16 ($941, 4.8 against 6.2 expected: 2.1) and Pixel 10 Pro (3.1).

**Known limit.** The line is a log fit through a small catalogue and is least certain at the low end: the cheapest phone with an overall is the A17 at $200 (Value 7.6, because a line fitted from $334 upwards expects only 0.7 there). Treat sub-$350 Value as indicative until more cheap phones have full evidence.

#### Stage 2: Value (0-10), cheapness to relative; overall scores are unchanged

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | cheapness | relative | Rank cheapness | Rank relative | Move |
|---|---|---|---|---|---|---|
| oneplus-15 | 899.99 | 5.0 | 10.0 | 16 | 1 | +15 |
| galaxy-a17-5g | 199.99 | 10.0 | 7.6 | 1 | 2 | -1 |
| iphone-18-pro-max | 1299 | 2.2 | 7.4 | 31 | 3 | +28 |
| iphone-17-pro-max | 1199 | 2.9 | 7.3 | 25 | 4 | +21 |
| xiaomi-17t-pro | 1071 | 3.8 | 7.0 | 21 | 5 | +16 |
| iphone-17-pro | 1099 | 3.6 | 6.8 | 22 | 6 | +16 |
| iphone-18-pro | 1199 | 2.9 | 6.7 | 25 | 7 | +18 |
| galaxy-s26-ultra | 1299.99 | 2.1 | 6.5 | 33 | 8 | +25 |
| xiaomi-17-ultra | 1750 | 0.0 | 6.4 | 35 | 9 | +26 |
| galaxy-s26 | 899.99 | 5.0 | 5.9 | 16 | 10 | +6 |
| redmi-note-15-5g | 334 | 9.0 | 5.8 | 3 | 11 | -8 |
| xiaomi-17t | 870 | 5.2 | 5.5 | 15 | 12 | +3 |
| pixel-10a | 499 | 7.9 | 5.4 | 7 | 13 | -6 |
| galaxy-s25-ultra | 1299.99 | 2.1 | 5.3 | 33 | 14 | +19 |
| redmi-note-17-pro-max | 494 | 7.9 | 5.1 | 7 | 15 | -8 |
| redmi-note-15-pro-5g | 468 | 8.1 | 4.6 | 6 | 16 | -10 |
| pixel-11 | 899 | 5.0 | 4.5 | 16 | 17 | -1 |
| galaxy-a27 | 349.99 | 8.9 | 4.5 | 4 | 17 | -13 |
| iphone-17e | 599 | 7.2 | 3.9 | 12 | 19 | -7 |
| pixel-11-pro-xl | 1299 | 2.2 | 3.8 | 31 | 20 | +11 |
| galaxy-a37 | 449.99 | 8.2 | 3.8 | 5 | 20 | -15 |
| redmi-note-15-pro-plus | 575 | 7.3 | 3.8 | 11 | 20 | -9 |
| pixel-11-pro | 1099 | 3.6 | 3.5 | 22 | 23 | -1 |
| galaxy-a57 | 549.99 | 7.5 | 3.3 | 10 | 24 | -14 |
| pixel-10-pro-xl | 1199 | 2.9 | 3.3 | 25 | 24 | +1 |
| pixel-10-pro | 999 | 4.3 | 3.1 | 20 | 26 | -6 |
| oppo-reno16-pro | 1210 | 2.8 | 2.6 | 29 | 27 | +2 |
| oppo-reno16 | 941 | 4.7 | 2.1 | 19 | 28 | -9 |
| galaxy-z-flip8 | 1199.99 | 2.9 | 0.3 | 25 | 29 | -4 |
| oppo-find-x10 | n/a | n/a | n/a | - | - |  |
| oppo-find-x10-pro-max | n/a | n/a | n/a | - | - |  |
| galaxy-s26-fe | 699.99 | 6.4 | n/a | 13 | - |  |
| pixel-11-pro-fold | 1899 | 0.0 | n/a | 35 | - |  |
| galaxy-z-fold8 | 1899.99 | 0.0 | n/a | 35 | - |  |
| honor-600 | 749 | 6.1 | n/a | 14 | - |  |
| honor-600-pro | 1226 | 2.7 | n/a | 30 | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | 7.9 | n/a | 7 | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | 3.6 | n/a | 22 | - |  |
| vivo-v70 | n/a | n/a | n/a | - | - |  |
| infinix-note-60-pro | n/a | n/a | n/a | - | - |  |
| realme-16-pro-plus | n/a | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | 10.0 | n/a | 1 | - |  |
| galaxy-a07 | n/a | n/a | n/a | - | - |  |

Biggest rank moves: iphone-18-pro-max 31->3, xiaomi-17-ultra 35->9, galaxy-s26-ultra 33->8, iphone-17-pro-max 25->4, galaxy-s25-ultra 33->14.

## 3. No double counting, and anchors that leave headroom

**Problems (audit finding 7).** Battery capacity and measured endurance correlate at r = 0.78 and both sat in Battery (25% + 50%), and endurance was also 35% of Travel. Satellite was 30% of Travel, so any phone without it lost up to 3 points. Display size rated 9.5 or more on 14 of 45 phones and was 20% of Productivity. Several 10/10 marks were exceeded by the best phones (Geekbench 12,794 against 11,000; endurance 25.4 h against 20 h; GPU 7,942 against 7,500).

### 3a. Battery: capacity yields to measured endurance

| | before | after |
|---|---|---|
| capacity | 25 | **10** (40 when endurance is not measured) |
| wired charging | 15 | 20 |
| wireless charging | 10 | 10 |
| measured endurance | 50 | 60 |

Why: endurance already contains the cell size and the efficiency of the phone; once it is measured, capacity adds almost nothing and only double-counts the same battery. When endurance is pending (1 phone), capacity is the best proxy we have and stands in at 40. A 4,500 mAh phone that lasts 22 h now beats a 7,500 mAh phone that lasts 12 h in Battery (tested).

**Coverage is counted on the base weights, never the substituted ones.** If the stand-in weight counted as evidence, a phone would look better evidenced for missing its key measurement. A phone with no endurance figure now has 40% Battery coverage (provisional), where before it had 50%.

### 3b. Travel: SIM first, endurance second, satellite last

| | before | after |
|---|---|---|
| SIM flexibility (eSIM / dual SIM) | 35 | **55** |
| measured endurance | 35 | **30** |
| satellite | 30 | **15** |
| IP rating (new, optional) | n/a | +10 when evidenced |

Why: what makes a phone easy to travel with is using a local SIM (eSIM plus a physical slot) and getting through a long day away from a charger. Satellite helps a few people in a few places. Satellite at 30% cost every phone without it up to 3 points; it now costs 1.5.

**Cost, stated plainly.** Raising the SIM weight means a phone whose SIM figure is still pending cannot reach 60% Travel coverage any more. Four phones go from confident to provisional Travel for that reason: OnePlus 15, Xiaomi 17 Ultra, Tecno Camon 50 Ultra and Moto G 2026. Travel is not part of the overall score, so no overall moves for this; it affects only Travel in Find my phone and in comparisons. The fix is data (their eSIM figure from the official spec sheet), not a weaker rule.

### 3c. Productivity

| | before | after |
|---|---|---|
| display size | 20 | 15 |
| RAM | 15 | 15 |
| base storage | 15 | 10 |
| software support | 25 | 25 |
| processor | 25 | 35 |

Display size no longer saturates (see anchors) and stays the weakest "work" signal; base storage largely tracks the price tier. The processor is the one measured number in the group, so it carries the most. This is a judgement call and is flagged as such: nothing in the evidence can prove the exact split.

### 3d. Anchors: one written rule

> The 10/10 mark sits a little above (about 5 to 10%) the best result measured in the catalogue, so the leader reads near 9. The exceptions are where the top of the scale is a real ceiling.

| Factor | 10/10 before | 10/10 after | Best measured | Leader reads |
|---|---|---|---|---|
| Graphics benchmark | 7,500 | **8,500** | 7,942 | 9.3 (was 10) |
| Processor benchmark | 11,000 | **13,500** | 12,794 | 9.4 (was 10) |
| Measured endurance | 20 h | **27 h** | 25.4 h | 9.2 (was 10) |
| Battery capacity | 7,500 mAh | **10,000 mAh** | 9,210 mAh | 8.9 (was 10) |
| DXOMARK camera | 170 | **180** | 172 | 9.2 (was 10) |
| DXOMARK video | 175 | **185** | 176 | 9.1 (was 10) |
| Display size | 6.9" | **8.4"** (6.0" = 0) | 8.0" (foldable) | 8.3; the largest slab (6.9") reads 3.8 |
| Software support | 7 years | **8 years** | 7 years | 8.3 (was 10; 14 of 25 phones sat at 10) |
| Sustained performance | 90% | **100%** | 99.8% | 9.97 (a real ceiling, see below) |

Left alone, with the reason (each is a real ceiling, not a figure with room above it):

- **Telephoto 5x, 4K at 120 fps, wireless charging 50 W, refresh rate 144 Hz, main sensor 1 inch, wired charging 100 W, RAM 16 GB, storage 512 GB.** Nothing in the catalogue goes beyond them, or going beyond buys nothing visible. 120 fps is the most any phone records at 4K; 100 W is where charging time stops improving in practice, so a 100 W and a 120 W phone tie at 10 by design.
- **Sustained performance** is a ratio whose physical maximum is 100%. A phone that does not throttle at all does lead.
- **Ultra-wide resolution (50 MP)**: 17 of 44 phones sit at 50 MP, which is the practical ceiling for an ultra-wide. One entry reads **200 MP (OPPO Find X10 Pro Max)**, which looks like it may belong to another lens; it clamps to 10 either way. I did not change it (I do not research data); it is worth a look by the data pass.

A test now enforces the rule: for every numeric factor outside that list, no phone may read above 9.7 and no more than 10% of phones may sit at the top; every `classBest` must be at or below the whole-market anchor.

### Effect

Everything shifts down, and the top spreads out. Mean overall of the 35 phones with one: 5.65 to 4.87. Highest: 8.9 to 7.8. Productivity mean 6.36 to 4.70 (the largest drop: the old marks were the easiest to reach), Battery 6.31 to 4.64. Phones scoring 9.5 or above in an area: Battery 5 to 0, Productivity 1 to 0, Gaming 1 to 0. Rank order is almost unchanged (the 0 to 10 mapping is monotone per factor), which is why the overall table below shows few moves: the point of this commit is honesty of scale and the removal of double counting, and the biggest rank effects are in Battery, where Redmi Note 17 Pro Max falls from a perfect 10.0 (rank 1) to 8.3 (rank 3) because its 9,210 mAh cell no longer scores 10 for capacity on top of a 10 for endurance, and OPPO Find X10 Pro Max (25.4 h) takes first place.

**More faithful?** Yes for the three reasons that matter to a buyer: (1) the best phone no longer reads "perfect", so a better phone next year has somewhere to go; (2) a large battery stops being paid for twice; (3) phones without satellite are no longer docked a third of their travel score for a feature few people can use.

#### Stage 3: overall

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | v2.2 | v2.3 | Rank v2.2 | Rank v2.3 | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 8.9 | 7.8 | 1 | 1 | 0 |
| oneplus-15 | 899.99 | 8.5 | 7.7 | 2 | 2 | 0 |
| oppo-find-x10-pro-max | n/a | 8.4 | 7.6 | 3 | 3 | 0 |
| iphone-18-pro-max | 1299 | 8.4 | 7.5 | 3 | 4 | -1 |
| galaxy-s26-ultra | 1299.99 | 8.0 | 7.2 | 6 | 5 | +1 |
| oppo-find-x10 | n/a | 7.7 | 7.1 | 8 | 6 | +2 |
| iphone-18-pro | 1199 | 7.8 | 7.0 | 7 | 7 | 0 |
| iphone-17-pro-max | 1199 | 8.1 | 7.0 | 5 | 7 | -2 |
| xiaomi-17t-pro | 1071 | 7.6 | 6.8 | 9 | 9 | 0 |
| iphone-17-pro | 1099 | 7.6 | 6.6 | 9 | 10 | -1 |
| galaxy-s25-ultra | 1299.99 | 7.4 | 6.5 | 11 | 11 | 0 |
| pixel-11-pro-xl | 1299 | 6.7 | 5.8 | 12 | 12 | 0 |
| galaxy-s26 | 899.99 | 6.5 | 5.8 | 13 | 12 | +1 |
| pixel-10-pro-xl | 1199 | 6.2 | 5.4 | 14 | 14 | 0 |
| pixel-11-pro | 1099 | 6.0 | 5.3 | 16 | 15 | +1 |
| xiaomi-17t | 870 | 6.2 | 5.3 | 14 | 15 | -1 |
| oppo-reno16-pro | 1210 | 5.9 | 5.1 | 17 | 17 | 0 |
| pixel-11 | 899 | 5.8 | 5.0 | 18 | 18 | 0 |
| pixel-10-pro | 999 | 5.5 | 5.0 | 19 | 18 | +1 |
| realme-16-pro-plus | n/a | 5.1 | 4.2 | 20 | 20 | 0 |
| galaxy-z-flip8 | 1199.99 | 4.8 | 4.1 | 21 | 21 | 0 |
| oppo-reno16 | 941 | 4.8 | 4.1 | 21 | 21 | 0 |
| vivo-v70 | n/a | 4.8 | 4.1 | 21 | 21 | 0 |
| pixel-10a | 499 | 4.3 | 3.6 | 24 | 24 | 0 |
| redmi-note-17-pro-max | 494 | 4.1 | 3.5 | 26 | 25 | +1 |
| iphone-17e | 599 | 4.2 | 3.4 | 25 | 26 | -1 |
| redmi-note-15-pro-plus | 575 | 4.0 | 3.2 | 27 | 27 | 0 |
| infinix-note-60-pro | n/a | 3.9 | 3.1 | 28 | 28 | 0 |
| galaxy-a57 | 549.99 | 3.6 | 3.0 | 30 | 29 | +1 |
| redmi-note-15-pro-5g | 468 | 3.7 | 2.8 | 29 | 30 | -1 |
| galaxy-a37 | 449.99 | 3.2 | 2.6 | 31 | 31 | 0 |
| redmi-note-15-5g | 334 | 3.1 | 2.4 | 32 | 32 | 0 |
| galaxy-a27 | 349.99 | 2.7 | 2.1 | 33 | 33 | 0 |
| galaxy-a07 | n/a | 2.1 | 1.5 | 34 | 34 | 0 |
| galaxy-a17-5g | 199.99 | 2.0 | 1.4 | 35 | 35 | 0 |
| galaxy-s26-fe | 699.99 | n/a | n/a | - | - |  |
| pixel-11-pro-fold | 1899 | n/a | n/a | - | - |  |
| galaxy-z-fold8 | 1899.99 | n/a | n/a | - | - |  |
| honor-600 | 749 | n/a | n/a | - | - |  |
| honor-600-pro | 1226 | n/a | n/a | - | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | n/a | n/a | - | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | n/a | n/a | - | - |  |

Biggest rank moves: oppo-find-x10 8->6, iphone-17-pro-max 5->7, iphone-18-pro-max 3->4, galaxy-s26-ultra 6->5, iphone-17-pro 9->10.

#### Stage 3: Battery

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | v2.2 | v2.3 | Rank v2.2 | Rank v2.3 | Move |
|---|---|---|---|---|---|---|
| oppo-find-x10-pro-max | n/a | 9.5 | 8.7 | 4 | 1 | +3 |
| oppo-find-x10 | n/a | 9.5 | 8.6 | 4 | 2 | +2 |
| redmi-note-17-pro-max | 494 | 10.0 | 8.3 | 1 | 3 | -2 |
| oneplus-15 | 899.99 | 9.6 | 8.0 | 3 | 4 | -1 |
| xiaomi-17t-pro | 1071 | 9.7 | 7.9 | 2 | 5 | -3 |
| xiaomi-17-ultra | 1750 | 8.7 | 6.8 | 6 | 6 | 0 |
| vivo-v70-fe | n/a | 8.6 | 6.4 | 8 | 7 | +1 |
| honor-600-pro | 1226 | 8.2 | 6.2 | 9 | 8 | +1 |
| iphone-18-pro-max | 1299 | 8.7 | 5.9 | 6 | 9 | -3 |
| oppo-reno16-pro | 1210 | 7.6 | 5.6 | 12 | 10 | +2 |
| redmi-note-15-pro-plus | 575 | 7.5 | 5.6 | 14 | 10 | +4 |
| honor-600 | 749 | 7.6 | 5.4 | 12 | 12 | 0 |
| infinix-note-60-pro | n/a | 7.0 | 5.4 | 16 | 12 | +4 |
| realme-16-pro-plus | n/a | 7.7 | 5.4 | 11 | 12 | -1 |
| xiaomi-17t | 870 | 7.5 | 5.2 | 14 | 15 | -1 |
| iphone-17-pro-max | 1199 | 7.8 | 5.2 | 10 | 15 | -5 |
| vivo-v70 | n/a | 7.0 | 5.1 | 16 | 17 | -1 |
| oppo-reno16 | 941 | 6.5 | 4.8 | 19 | 18 | +1 |
| iphone-18-pro | 1199 | 6.9 | 4.7 | 18 | 19 | -1 |
| galaxy-s26-ultra | 1299.99 | 5.9 | 4.6 | 23 | 20 | +3 |
| pixel-11-pro-xl | 1299 | 5.9 | 4.3 | 23 | 21 | +2 |
| tecno-camon-50-ultra | n/a | 6.5 | 4.2 | 19 | 22 | -3 |
| galaxy-s26-plus | 1099.99 | 5.5 | 4.1 | 27 | 23 | +4 |
| iphone-17-pro | 1099 | 6.0 | 4.1 | 22 | 23 | -1 |
| redmi-note-15-pro-5g | 468 | 6.3 | 4.0 | 21 | 25 | -4 |
| moto-g-2026 | 199.99 | 5.8 | 3.9 | 25 | 26 | -1 |
| nothing-phone-4a-pro | 499 | 5.4 | 3.8 | 28 | 27 | +1 |
| iphone-17e | 599 | 5.8 | 3.8 | 25 | 27 | -2 |
| pixel-11 | 899 | 5.1 | 3.6 | 29 | 29 | 0 |
| pixel-11-pro | 1099 | 5.1 | 3.6 | 29 | 29 | 0 |
| galaxy-s25-ultra | 1299.99 | 5.0 | 3.6 | 33 | 29 | +4 |
| galaxy-s26-fe | 699.99 | 4.8 | 3.5 | 34 | 32 | +2 |
| pixel-10a | 499 | 5.1 | 3.5 | 29 | 32 | -3 |
| redmi-note-15-5g | 334 | 5.1 | 3.5 | 29 | 32 | -3 |
| galaxy-z-fold8 | 1899.99 | 4.5 | 3.3 | 35 | 35 | 0 |
| galaxy-s26 | 899.99 | 4.5 | 3.2 | 35 | 36 | -1 |
| pixel-10-pro-xl | 1199 | 4.2 | 3.0 | 37 | 37 | 0 |
| galaxy-a37 | 449.99 | 4.1 | 2.9 | 39 | 38 | +1 |
| galaxy-a57 | 549.99 | 4.2 | 2.9 | 37 | 38 | -1 |
| pixel-11-pro-fold | 1899 | 3.7 | 2.8 | 41 | 40 | +1 |
| galaxy-z-flip8 | 1199.99 | 3.9 | 2.8 | 40 | 40 | 0 |
| galaxy-a07 | n/a | 3.7 | 2.4 | 41 | 42 | -1 |
| pixel-10-pro | 999 | 3.4 | 2.3 | 43 | 43 | 0 |
| galaxy-a27 | 349.99 | 3.3 | 2.1 | 44 | 44 | 0 |
| galaxy-a17-5g | 199.99 | 3.0 | 1.8 | 45 | 45 | 0 |

Biggest rank moves: iphone-17-pro-max 10->15, redmi-note-15-pro-plus 14->10, infinix-note-60-pro 16->12, galaxy-s26-plus 27->23, redmi-note-15-pro-5g 21->25.

#### Stage 3: Travel

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | v2.2 | v2.3 | Rank v2.2 | Rank v2.3 | Move |
|---|---|---|---|---|---|---|
| pixel-11-pro-fold | 1899 | 8.6 | 9.4 | 3 | 1 | +2 |
| oppo-find-x10-pro-max | n/a | 7.0 | 8.3 | 15 | 2 | +13 |
| galaxy-s26-ultra | 1299.99 | 9.0 | 8.3 | 1 | 2 | -1 |
| oppo-find-x10 | n/a | 7.0 | 8.2 | 15 | 4 | +11 |
| redmi-note-17-pro-max | 494 | 7.0 | 7.8 | 15 | 5 | +10 |
| galaxy-s26 | 899.99 | 8.1 | 7.8 | 5 | 5 | 0 |
| galaxy-s26-fe | 699.99 | 7.9 | 7.7 | 7 | 7 | 0 |
| xiaomi-17t-pro | 1071 | 7.0 | 7.7 | 15 | 7 | +8 |
| pixel-10a | 499 | 7.7 | 7.7 | 9 | 7 | +2 |
| galaxy-s25-ultra | 1299.99 | 7.9 | 7.7 | 7 | 7 | 0 |
| galaxy-z-flip8 | 1199.99 | 7.6 | 7.6 | 11 | 11 | 0 |
| galaxy-z-fold8 | 1899.99 | 7.5 | 7.6 | 13 | 11 | +2 |
| oppo-reno16-pro | 1210 | 6.9 | 7.3 | 20 | 13 | +7 |
| iphone-18-pro-max | 1299 | 8.7 | 7.2 | 2 | 14 | -12 |
| honor-600-pro | 1226 | 6.4 | 7.1 | 23 | 15 | +8 |
| xiaomi-17t | 870 | 6.2 | 7.0 | 24 | 16 | +8 |
| oppo-reno16 | 941 | 6.1 | 6.9 | 25 | 17 | +8 |
| honor-600 | 749 | 6.1 | 6.9 | 25 | 17 | +8 |
| vivo-v70 | n/a | 6.1 | 6.9 | 25 | 17 | +8 |
| iphone-17-pro-max | 1199 | 8.4 | 6.9 | 4 | 17 | -13 |
| redmi-note-15-pro-plus | 575 | 5.8 | 6.8 | 28 | 21 | +7 |
| iphone-18-pro | 1199 | 8.0 | 6.7 | 6 | 22 | -16 |
| redmi-note-15-pro-5g | 468 | 5.7 | 6.7 | 30 | 22 | +8 |
| nothing-phone-4a-pro | 499 | 5.6 | 6.6 | 32 | 24 | +8 |
| iphone-17e | 599 | 7.7 | 6.5 | 9 | 25 | -16 |
| iphone-17-pro | 1099 | 7.6 | 6.5 | 11 | 25 | -14 |
| galaxy-a37 | 449.99 | 5.2 | 6.4 | 35 | 27 | +8 |
| galaxy-a57 | 549.99 | 5.3 | 6.4 | 34 | 27 | +7 |
| pixel-11-pro-xl | 1299 | 7.1 | 6.3 | 14 | 29 | -15 |
| pixel-11 | 899 | 6.8 | 6.1 | 21 | 30 | -9 |
| pixel-11-pro | 1099 | 6.8 | 6.1 | 21 | 30 | -9 |
| galaxy-a17-5g | 199.99 | 4.6 | 6.1 | 38 | 30 | +8 |
| pixel-10-pro | 999 | 5.7 | 5.6 | 30 | 33 | -3 |
| pixel-10-pro-xl | 1199 | 5.8 | 5.6 | 28 | 33 | -5 |
| oneplus-15 | 899.99 | 5.4 | 5.3 | 33 | 35 | -2 |
| galaxy-s26-plus | 1099.99 | 7.0 | 4.4 | 15 | 36 | -21 |
| vivo-v70-fe | n/a | 4.9 | 4.2 | 37 | 37 | 0 |
| xiaomi-17-ultra | 1750 | 5.0 | 3.9 | 36 | 38 | -2 |
| realme-16-pro-plus | n/a | 4.4 | 3.8 | 39 | 39 | 0 |
| infinix-note-60-pro | n/a | 3.8 | 3.5 | 41 | 40 | +1 |
| redmi-note-15-5g | 334 | 3.2 | 3.2 | 43 | 41 | +2 |
| moto-g-2026 | 199.99 | 3.9 | 3.1 | 40 | 42 | -2 |
| galaxy-a27 | 349.99 | 2.8 | 3.0 | 44 | 43 | +1 |
| galaxy-a07 | n/a | 2.8 | 3.0 | 44 | 43 | +1 |
| tecno-camon-50-ultra | n/a | 3.6 | 2.8 | 42 | 45 | -3 |

Biggest rank moves: galaxy-s26-plus 15->36, iphone-18-pro 6->22, iphone-17e 9->25, pixel-11-pro-xl 14->29, iphone-17-pro 11->25.

#### Stage 3: Productivity

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | v2.2 | v2.3 | Rank v2.2 | Rank v2.3 | Move |
|---|---|---|---|---|---|---|
| pixel-11-pro-fold | 1899 | 8.9 | 8.1 | 3 | 1 | +2 |
| xiaomi-17-ultra | 1750 | 10.0 | 7.8 | 1 | 2 | -1 |
| iphone-18-pro-max | 1299 | 8.6 | 7.2 | 5 | 3 | +2 |
| galaxy-z-fold8 | 1899.99 | 8.6 | 7.2 | 5 | 3 | +2 |
| galaxy-s26-ultra | 1299.99 | 8.7 | 7.0 | 4 | 5 | -1 |
| oppo-find-x10-pro-max | n/a | 9.0 | 6.9 | 2 | 6 | -4 |
| galaxy-z-flip8 | 1199.99 | 8.5 | 6.7 | 7 | 7 | 0 |
| galaxy-s26-plus | 1099.99 | 8.4 | 6.7 | 8 | 7 | +1 |
| galaxy-s25-ultra | 1299.99 | 8.4 | 6.6 | 8 | 9 | -1 |
| iphone-18-pro | 1199 | 7.2 | 6.4 | 16 | 10 | +6 |
| galaxy-s26 | 899.99 | 7.7 | 6.3 | 13 | 11 | +2 |
| oneplus-15 | 899.99 | 7.9 | 6.2 | 11 | 12 | -1 |
| xiaomi-17t-pro | 1071 | 7.7 | 5.9 | 13 | 13 | 0 |
| iphone-17-pro-max | 1199 | 8.2 | 5.9 | 10 | 13 | -3 |
| pixel-10-pro-xl | 1199 | 7.8 | 5.9 | 12 | 13 | -1 |
| pixel-11-pro-xl | 1299 | 7.6 | 5.8 | 15 | 16 | -1 |
| oppo-find-x10 | n/a | 7.1 | 5.6 | 17 | 17 | 0 |
| pixel-11 | 899 | 7.0 | 5.5 | 18 | 18 | 0 |
| pixel-11-pro | 1099 | 7.0 | 5.5 | 18 | 18 | 0 |
| honor-600-pro | 1226 | 7.0 | 5.4 | 18 | 20 | -2 |
| pixel-10-pro | 999 | 6.7 | 5.4 | 22 | 20 | +2 |
| iphone-17-pro | 1099 | 6.9 | 5.3 | 21 | 22 | -1 |
| galaxy-s26-fe | 699.99 | 6.7 | 5.1 | 22 | 23 | -1 |
| oppo-reno16-pro | 1210 | 6.7 | 4.9 | 22 | 24 | -2 |
| iphone-17e | 599 | 6.1 | 4.7 | 25 | 25 | 0 |
| xiaomi-17t | 870 | 5.6 | 4.2 | 26 | 26 | 0 |
| pixel-10a | 499 | 5.3 | 3.9 | 28 | 27 | +1 |
| honor-600 | 749 | 5.5 | 3.8 | 27 | 28 | -1 |
| galaxy-a57 | 549.99 | 5.3 | 3.7 | 28 | 29 | -1 |
| vivo-v70 | n/a | 5.0 | 3.5 | 30 | 30 | 0 |
| galaxy-a37 | 449.99 | 4.8 | 3.2 | 32 | 31 | +1 |
| galaxy-a27 | 349.99 | 4.7 | 3.1 | 35 | 32 | +3 |
| realme-16-pro-plus | n/a | 5.0 | 3.0 | 30 | 33 | -3 |
| infinix-note-60-pro | n/a | 4.8 | 2.8 | 32 | 34 | -2 |
| tecno-camon-50-ultra | n/a | 4.7 | 2.7 | 35 | 35 | 0 |
| redmi-note-15-pro-plus | 575 | 4.8 | 2.7 | 32 | 35 | -3 |
| redmi-note-17-pro-max | 494 | 4.1 | 2.6 | 40 | 37 | +3 |
| oppo-reno16 | 941 | 4.1 | 2.6 | 40 | 37 | +3 |
| vivo-v70-fe | n/a | 4.7 | 2.6 | 35 | 37 | -2 |
| redmi-note-15-pro-5g | 468 | 4.7 | 2.6 | 35 | 37 | -2 |
| nothing-phone-4a-pro | 499 | 3.9 | 2.5 | 43 | 41 | +2 |
| galaxy-a17-5g | 199.99 | 4.2 | 2.5 | 39 | 41 | -2 |
| galaxy-a07 | n/a | 4.0 | 2.4 | 42 | 43 | -1 |
| redmi-note-15-5g | 334 | 3.6 | 1.8 | 44 | 44 | 0 |
| moto-g-2026 | 199.99 | 3.0 | 1.2 | 45 | 45 | 0 |

Biggest rank moves: iphone-18-pro 16->10, oppo-find-x10-pro-max 2->6, iphone-17-pro-max 10->13, galaxy-a27 35->32, realme-16-pro-plus 30->33.

## 4. Thin evidence, and the 60% cliff

**Problems (audit findings 4 and 5).** 28 of 37 confident Video scores rest on only two factors (4K frame rate and log/RAW; the independent video score is missing for 34 phones). iPhone 18 Pro Max's 10.0 video came from those two. And Find my phone treated coverage as a cliff: Galaxy S26 video (8.8 at 70% evidence) counted fully while Galaxy S26 Plus (5.0 at 35%) counted 0, for the same camera features.

### 4a. "Thin" is its own state, separate from "provisional"

- **Thin** = the group has three or more factors and fewer than three are evidenced. (Video and Travel have exactly three, so they are thin unless all three are in; Value and AI are single-factor groups and exempt.) 53 of the groups in the catalogue are thin today.
- **Provisional** (under 60% coverage) is unchanged. A thin score can still be confident (Video at 65% coverage), so the overall is still computed: folding "thin" into "confident" would have deleted the overall of most phones.
- Every place a score is shown now says **"based on N of M factors"** when it is thin or provisional: the phone page score grid and its calculation text, the comparison cards, the Best pages' rows, and the Find my phone reasons. The phone page's overall block says how many of its five areas are thin.
- A thin score **cannot decide anything by itself**: it cannot name a comparison winner (the question reads "Basis needs at least 3 evidenced factors for both phones, and the X falls short; the scores are shown for reference only"), cannot be a phone's top use case, cannot take first place on a Best page, and a phone needs at least four of its five areas on solid evidence to hold a "best pick at its price" title.

Effect: 1,054 of the 7,920 comparison questions that previously named a winner or a tie now say "not enough evidence" (almost all Video: video verdicts exist for 36 pairs instead of 666). The best-pick titles are unchanged (OnePlus 15, Xiaomi 17 Ultra, realme 16 Pro+, Redmi Note 15 5G each already had four solid areas). Best pages: "Best phone for video" used to open with iPhone 17 Pro Max and iPhone 18 Pro Max at 10.0 (thin: 4K120 and log+RAW only); it now opens with iPhone 18 Pro (9.7, three factors including the independent video test), then iPhone 17 Pro, Galaxy S26 Ultra, Xiaomi 17 Ultra. That is the better-evidenced order.

### 4b. Ranking: shrinkage towards the market median, for ranking only

```
trust = min( 1, coverage / 80,  evidenced factors / 3 )      (the factor-count term only for groups of 3 or more factors)
counted score = trust × displayed score + (1 − trust) × market median of that area
```

- **The displayed score is never changed.** This number is used only to order phones (Find my phone, the Best pages).
- Continuous: there is no cliff anywhere in the ramp (tested point by point from 1% to 100% coverage).
- At 80% coverage with three evidenced factors trust is 1 and the counted score equals the displayed one exactly (tested for every phone and area).
- The median is the catalogue's, taken from all phones, not the filtered result list.
- **A group with no score at all counts as 0**, as before: nothing is known and a guess must not help. This leaves one step, between "no evidence" and "a little evidence".
- The fit % on screen is computed from the counted scores, so the percentage never contradicts the order (a phone cannot show 60% above one showing 70%). The reason line says "Counted as X because it rests on N of M factors", and the displayed score beside it is unchanged.
- **Stated plainly:** a thinly evidenced phone whose score is *below* the median is lifted towards the median, because the neutral assumption for an unknown is "typical". The cost is that a phone with little evidence for an area can outrank a fully evidenced phone that is slightly below typical in it. I chose the median because the alternative (a harsher prior, such as the lower quartile) would treat "we do not know" as "probably bad", which is exactly the unfair punishment the brief rules out. The consequence is visible below: Galaxy S26 FE (video 10.0 at 35% evidence) goes from 16.8% to 53.8% for a video-and-photo ask.
- Best pages order by the counted score too, and the first place is only ever given to a non-thin score.
- **Find my phone, #1 (decided by Adam, November 2026).** The list keeps the order above, but the best match is never a phone whose fit leans on a provisional area (under 60% evidence): it goes to the first phone with no provisional area, and any phone ranked above it is listed next with the reason shown (`top` and `heldBack` in `lib/matcher.ts`).

**Is the new order more faithful?** For the audit's own case, yes: Galaxy S26 video now counts 7.0 against S26 Plus 4.4 (it used to be 8.8 against 0 for the same camera features; the gap that remains is the real difference in evidence and score). Phones that were buried for lacking one test (Galaxy S26 FE rank 37 to 19, Galaxy Z Fold8 39 to 20, Honor 600 Pro 34 to 27, Nothing Phone 4a Pro 40 to 29) now sit where their partial evidence puts them. The expected side effect is that the thoroughly evidenced mid-range phones (Redmi Note 15 Pro, Galaxy A57, iPhone 17e) slip by 7 to 10 places in that query, because they no longer beat the unknowns by default; their own scores did not move.

Overall scores are unchanged by this commit (the overall uses the displayed scores).

#### Stage 4: Find my phone, video 3 + photography 2 (fit %, all 45 phones)

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | fit% (old) | fit% (new) | Rank fit% (old) | Rank fit% (new) | Move |
|---|---|---|---|---|---|---|
| iphone-18-pro | 1199 | 91.0 | 91.0 | 1 | 1 | 0 |
| iphone-17-pro | 1099 | 90.0 | 90.0 | 4 | 2 | +2 |
| galaxy-s26-ultra | 1299.99 | 89.6 | 88.6 | 5 | 3 | +2 |
| xiaomi-17-ultra | 1750 | 87.4 | 87.4 | 6 | 4 | +2 |
| galaxy-s25-ultra | 1299.99 | 83.6 | 82.7 | 7 | 5 | +2 |
| iphone-18-pro-max | 1299 | 90.8 | 77.0 | 2 | 6 | -4 |
| iphone-17-pro-max | 1199 | 90.8 | 77.0 | 2 | 6 | -4 |
| oppo-find-x10-pro-max | n/a | 81.8 | 70.5 | 8 | 8 | 0 |
| oneplus-15 | 899.99 | 80.6 | 69.5 | 9 | 9 | 0 |
| oppo-find-x10 | n/a | 79.4 | 68.5 | 10 | 10 | 0 |
| pixel-11-pro-xl | 1299 | 67.2 | 67.2 | 12 | 11 | +1 |
| pixel-10-pro-xl | 1199 | 65.8 | 65.8 | 14 | 12 | +2 |
| galaxy-s26 | 899.99 | 70.8 | 62.2 | 11 | 13 | -2 |
| xiaomi-17t-pro | 1071 | 66.0 | 60.0 | 13 | 14 | -1 |
| xiaomi-17t | 870 | 63.2 | 57.7 | 15 | 15 | 0 |
| pixel-11-pro | 1099 | 59.0 | 56.3 | 16 | 16 | 0 |
| pixel-10-pro | 999 | 59.0 | 56.3 | 16 | 16 | 0 |
| pixel-11 | 899 | 54.6 | 54.6 | 18 | 18 | 0 |
| galaxy-s26-fe | 699.99 | 16.8 | 53.8 | 37 | 19 | +18 |
| galaxy-z-fold8 | 1899.99 | 16.4 | 53.5 | 39 | 20 | +19 |
| oppo-reno16-pro | 1210 | 50.6 | 49.5 | 19 | 21 | -2 |
| pixel-11-pro-fold | 1899 | 49.0 | 48.2 | 20 | 22 | -2 |
| oppo-reno16 | 941 | 47.8 | 47.2 | 21 | 23 | -2 |
| tecno-camon-50-ultra | n/a | 20.0 | 46.4 | 35 | 24 | +11 |
| galaxy-s26-plus | 1099.99 | 16.8 | 43.8 | 37 | 25 | +12 |
| realme-16-pro-plus | n/a | 43.0 | 43.3 | 22 | 26 | -4 |
| honor-600-pro | 1226 | 20.8 | 43.1 | 34 | 27 | +7 |
| vivo-v70 | n/a | 41.0 | 41.7 | 23 | 28 | -5 |
| nothing-phone-4a-pro | 499 | 16.2 | 40.3 | 40 | 29 | +11 |
| galaxy-z-flip8 | 1199.99 | 33.8 | 35.9 | 24 | 30 | -6 |
| honor-600 | 749 | 10.8 | 35.0 | 41 | 31 | +10 |
| pixel-10a | 499 | 33.2 | 33.2 | 25 | 32 | -7 |
| vivo-v70-fe | n/a | 8.4 | 33.0 | 44 | 33 | +11 |
| redmi-note-15-pro-5g | 468 | 26.6 | 31.2 | 26 | 34 | -8 |
| redmi-note-15-pro-plus | 575 | 26.6 | 31.2 | 26 | 34 | -8 |
| galaxy-a57 | 549.99 | 25.4 | 30.3 | 29 | 36 | -7 |
| galaxy-a37 | 449.99 | 24.6 | 29.6 | 30 | 37 | -7 |
| iphone-17e | 599 | 25.8 | 29.4 | 28 | 38 | -10 |
| redmi-note-15-5g | 334 | 23.8 | 29.0 | 31 | 39 | -8 |
| redmi-note-17-pro-max | 494 | 21.8 | 27.3 | 32 | 40 | -8 |
| infinix-note-60-pro | n/a | 21.8 | 27.3 | 32 | 40 | -8 |
| galaxy-a27 | 349.99 | 17.8 | 24.1 | 36 | 42 | -6 |
| galaxy-a17-5g | 199.99 | 10.0 | 18.9 | 42 | 43 | -1 |
| galaxy-a07 | n/a | 9.2 | 18.2 | 43 | 44 | -1 |
| moto-g-2026 | 199.99 | 0.4 | 4.1 | 45 | 45 | 0 |

Biggest rank moves: galaxy-z-fold8 39->20, galaxy-s26-fe 37->19, galaxy-s26-plus 37->25, tecno-camon-50-ultra 35->24, nothing-phone-4a-pro 40->29.

#### Stage 4: Find my phone, the best all-rounder (five areas, equal weight; fit %, all 45 phones)

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | fit% (old) | fit% (new) | Rank fit% (old) | Rank fit% (new) | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 77.8 | 77.5 | 1 | 1 | 0 |
| oppo-find-x10-pro-max | n/a | 76.4 | 72.2 | 3 | 2 | +1 |
| oneplus-15 | 899.99 | 77.4 | 71.7 | 2 | 3 | -1 |
| galaxy-s26-ultra | 1299.99 | 71.6 | 71.1 | 5 | 4 | +1 |
| iphone-18-pro | 1199 | 70.0 | 69.0 | 7 | 5 | +2 |
| iphone-18-pro-max | 1299 | 74.8 | 67.7 | 4 | 6 | -2 |
| oppo-find-x10 | n/a | 71.4 | 67.6 | 6 | 7 | -1 |
| iphone-17-pro | 1099 | 66.4 | 66.3 | 10 | 8 | +2 |
| xiaomi-17t-pro | 1071 | 67.8 | 65.5 | 9 | 9 | 0 |
| galaxy-s25-ultra | 1299.99 | 65.4 | 65.0 | 11 | 10 | +1 |
| iphone-17-pro-max | 1199 | 70.0 | 64.0 | 7 | 11 | -4 |
| pixel-11-pro-xl | 1299 | 58.2 | 58.2 | 12 | 12 | 0 |
| galaxy-s26 | 899.99 | 57.6 | 54.7 | 13 | 13 | 0 |
| pixel-10-pro-xl | 1199 | 54.0 | 54.0 | 14 | 14 | 0 |
| galaxy-z-fold8 | 1899.99 | 41.0 | 53.5 | 24 | 15 | +9 |
| pixel-11-pro | 1099 | 53.4 | 52.1 | 15 | 16 | -1 |
| pixel-11-pro-fold | 1899 | 36.6 | 51.9 | 27 | 17 | +10 |
| xiaomi-17t | 870 | 53.4 | 51.4 | 15 | 18 | -3 |
| oppo-reno16-pro | 1210 | 51.0 | 50.5 | 17 | 19 | -2 |
| galaxy-s26-plus | 1099.99 | 41.4 | 50.5 | 22 | 19 | +3 |
| honor-600-pro | 1226 | 42.8 | 50.2 | 20 | 21 | -1 |
| pixel-11 | 899 | 50.0 | 50.0 | 18 | 22 | -4 |
| galaxy-s26-fe | 699.99 | 36.4 | 48.9 | 28 | 23 | +5 |
| pixel-10-pro | 999 | 49.8 | 48.5 | 19 | 24 | -5 |
| galaxy-z-flip8 | 1199.99 | 41.4 | 42.4 | 22 | 25 | -3 |
| realme-16-pro-plus | n/a | 41.8 | 42.2 | 21 | 26 | -5 |
| vivo-v70 | n/a | 41.0 | 41.4 | 24 | 27 | -3 |
| oppo-reno16 | 941 | 41.0 | 41.0 | 24 | 28 | -4 |
| tecno-camon-50-ultra | n/a | 29.2 | 38.3 | 36 | 29 | +7 |
| honor-600 | 749 | 29.6 | 37.9 | 35 | 30 | +5 |
| redmi-note-17-pro-max | 494 | 34.8 | 37.1 | 30 | 31 | -1 |
| nothing-phone-4a-pro | 499 | 25.4 | 37.0 | 40 | 32 | +8 |
| vivo-v70-fe | n/a | 27.4 | 36.3 | 38 | 33 | +5 |
| iphone-17e | 599 | 33.6 | 35.8 | 31 | 34 | -3 |
| pixel-10a | 499 | 35.6 | 35.6 | 29 | 35 | -6 |
| infinix-note-60-pro | n/a | 31.4 | 34.0 | 33 | 36 | -3 |
| redmi-note-15-pro-plus | 575 | 31.8 | 34.0 | 32 | 36 | -4 |
| galaxy-a57 | 549.99 | 30.0 | 32.0 | 34 | 38 | -4 |
| redmi-note-15-pro-5g | 468 | 28.2 | 30.4 | 37 | 39 | -2 |
| galaxy-a37 | 449.99 | 26.2 | 28.2 | 39 | 40 | -1 |
| redmi-note-15-5g | 334 | 23.8 | 26.3 | 41 | 41 | 0 |
| galaxy-a27 | 349.99 | 20.8 | 23.5 | 42 | 42 | 0 |
| galaxy-a07 | n/a | 14.6 | 18.2 | 43 | 43 | 0 |
| galaxy-a17-5g | 199.99 | 14.0 | 17.5 | 44 | 44 | 0 |
| moto-g-2026 | 199.99 | 13.6 | 15.9 | 45 | 45 | 0 |

Biggest rank moves: pixel-11-pro-fold 27->17, galaxy-z-fold8 24->15, nothing-phone-4a-pro 40->32, tecno-camon-50-ultra 36->29, pixel-10a 29->35.

## 5. Find my phone and "describe what you need"

**Problems (audit findings 8 to 11).** "Cheapest decent phone" returned OnePlus 15 ($900) first; "battery first, cheap" put OnePlus 15 first and Moto G second; "I need AI features" listed all 45 phones at 0%; the parser's Egyptian-pound rate (55.25) disagreed with the dated rate in `data/fx.ts`; price-less phones vanished from every price-limited search; "something like a Pixel" became a Google-only filter.

What changed, each as a rule that is shown to the visitor:

1. **Budgets use one rate.** `lib/understand.ts` no longer holds any exchange rate: it reads the dated rate in `data/fx.ts` (the one `npm run prices` refreshes on every build and the header currency picker uses). Tests derive their expected dollars from that rate, so they cannot fail when the rate moves.
2. **A budget is checked against the best price Basis has**, in order: the real store price in the budget's own currency (cheapest configuration in stock; an out-of-stock listing is not a price), the US launch price (a converted official launch price counts), then any tracked official-store price converted at the dated rate. A phone with none of these is left out with the reason shown. **Honest result: this recovers nothing today.** None of the eight priceless phones (Galaxy A07, Infinix Note 60 Pro, Tecno Camon 50 Ultra, realme 16 Pro+, vivo V70, vivo V70 FE, OPPO Find X10 and X10 Pro Max) has a tracked EGP or SAR store price, so "student under $400" still returns the same 4 phones and "under 10,000 EGP" still returns none (nothing is sold that cheaply). The code path is tested with an injected listing and will start working the day a store price is tracked. Two phones are close: OPPO's own notes give an Indian price (Rs 1,39,999 and Rs 1,99,999, dated 22 October 2026) that was never converted because no rate for rupees was held. Adding INR to `data/fx.ts` and a `pricing.converted` entry would price them; I did not do it because that is data work.
3. **"Cheapest" is an ordering, not a weight.** It drops the Value weight, uses the all-rounder profile when no use is named, and orders by price among phones that are not in the weakest quarter of the catalogue by overall score ("decent" is data-derived: overall 3.3 or more today). "Cheap" (cheap, affordable, inexpensive, budget phone, on a budget) keeps only the cheapest third of the phones Basis can price (up to about $700 today, derived). A plain "budget" next to a number stays a budget, not a wish for "cheap". The word "value" still sets the Value weight, which now means what it says.
4. **Asking only for something nobody can be scored on says so.** `matchPhones` returns `noEvidence`; the answer card says "Basis can't rank phones for AI yet. No phone has scored evidence for it, so any list would be arbitrary" instead of 45 rows at 0%. Asking for AI plus something measurable still ranks on the measurable part.
5. **Ties are marked**, and broken by unrounded fit, then evidence, then lower price, then name (never file order; the comparator is a total order, tested by reversing the phone list).
6. **"Something like a Pixel" is a look-alike wish, not a brand filter** (noted on screen). "I'd like a Pixel" and "I would like an iPhone" remain real brand asks; "anything like an iPhone but Android" keeps Android's exclusion of iPhones.
7. **30 scenario tests** (`scripts/test-matcher-scenarios.ts`, in the build) run real sentences end to end. They are property checks: budget, brand, size and weight limits hold for every ranked phone, the order follows the stated rule (fit, or price for "cheapest decent"), the floor is met, every phone is either ranked or left out with a reason, the result does not depend on file order, and the top results sit near the top of the relevant area's own ranking among the allowed phones. Only a few assertions name a phone's role, never an exact list, so a new phone or newly filled data cannot turn the file into a trap.

### Before and after

| Question | Before | After |
|---|---|---|
| cheapest decent phone | OnePlus 15 $900 (78%), Xiaomi 17 Ultra $1,750, Galaxy S26 Ultra $1,300 | Redmi Note 17 Pro Max $494, Pixel 10a $499, iPhone 17e $599 |
| battery first, cheap | OnePlus 15 $900 (90%), Xiaomi 17T Pro $1,071, Redmi Note 17 Pro Max | Redmi Note 17 Pro Max $494 (83%), Redmi Note 15 Pro+ $575, Redmi Note 15 Pro 5G $468; nothing over about $700 |
| I need AI features | 45 phones at 0% in file order | "Basis can't rank phones for AI yet", no list |
| student under $400 | Galaxy A17 5G, Redmi Note 15 5G, Galaxy A27, Moto G 2026 | the same four (no priceless phone has a store price to include) |
| under 10,000 EGP | nothing | nothing; the answer card offers the closest stretch |
| something like a Pixel | Google phones only | all brands, with a note |

Is the new order more faithful? For the three cheap asks, yes without qualification: the old answers were flagships to people who asked for the cheapest. The OnePlus 15 and Xiaomi 17 Ultra are still found by anyone who asks for "best camera" or "best phone". For "battery first, cheap" the winner is the same phone in both versions' top three (Redmi Note 17 Pro Max, $494, 8.3 Battery, the best Battery score among the phones up to about $700) but the list is now honest about price.

The fit % shown is computed from the counted scores of section 4, so it matches the order.

#### Stage 5: “cheapest decent phone” (all 45 phones)

Before: {} with weights {"value":3,"photography":2,"video":2,"gaming":2,"battery":2,"productivity":2}. After: {"cheapest":true} with weights {"photography":2,"video":2,"gaming":2,"battery":2,"productivity":2}.

| Phone | Price | Rank before (fit) | Rank after (fit) |
|---|---|---|---|
| redmi-note-17-pro-max | 494 | 21 (41%) | 1 (37%) |
| pixel-10a | 499 | 23 (40%) | 2 (36%) |
| iphone-17e | 599 | 28 (36%) | 3 (36%) |
| xiaomi-17t | 870 | 14 (52%) | 4 (51%) |
| pixel-11 | 899 | 16 (49%) | 5 (50%) |
| oneplus-15 | 899.99 | 1 (78%) | 6 (72%) |
| galaxy-s26 | 899.99 | 10 (56%) | 7 (55%) |
| oppo-reno16 | 941 | 27 (37%) | 8 (41%) |
| pixel-10-pro | 999 | 18 (46%) | 9 (48%) |
| xiaomi-17t-pro | 1071 | 6 (67%) | 10 (65%) |
| iphone-17-pro | 1099 | 7 (66%) | 11 (66%) |
| pixel-11-pro | 1099 | 17 (49%) | 12 (52%) |
| iphone-18-pro | 1199 | 5 (69%) | 13 (69%) |
| iphone-17-pro-max | 1199 | 8 (65%) | 14 (64%) |
| pixel-10-pro-xl | 1199 | 15 (49%) | 15 (54%) |
| galaxy-z-flip8 | 1199.99 | 30 (34%) | 16 (42%) |
| oppo-reno16-pro | 1210 | 19 (45%) | 17 (50%) |
| iphone-18-pro-max | 1299 | 4 (69%) | 18 (68%) |
| pixel-11-pro-xl | 1299 | 12 (53%) | 19 (58%) |
| galaxy-s26-ultra | 1299.99 | 3 (70%) | 20 (71%) |
| galaxy-s25-ultra | 1299.99 | 9 (62%) | 21 (65%) |
| xiaomi-17-ultra | 1750 | 2 (73%) | 22 (77%) |
| oppo-find-x10-pro-max | n/a | 11 (56%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| oppo-find-x10 | n/a | 13 (52%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| galaxy-z-fold8 | 1899.99 | 20 (41%) | left out: no overall score yet, so Basis cannot call it decent |
| pixel-11-pro-fold | 1899 | 22 (40%) | left out: no overall score yet, so Basis cannot call it decent |
| galaxy-s26-plus | 1099.99 | 24 (39%) | left out: no overall score yet, so Basis cannot call it decent |
| honor-600-pro | 1226 | 25 (39%) | left out: no overall score yet, so Basis cannot call it decent |
| galaxy-s26-fe | 699.99 | 26 (38%) | left out: no overall score yet, so Basis cannot call it decent |
| redmi-note-15-pro-plus | 575 | 29 (34%) | left out: overall 3.2 is in the weakest quarter (below 3.3), so not decent |
| redmi-note-15-5g | 334 | 31 (33%) | left out: overall 2.4 is in the weakest quarter (below 3.3), so not decent |
| redmi-note-15-pro-5g | 468 | 32 (33%) | left out: overall 2.8 is in the weakest quarter (below 3.3), so not decent |
| galaxy-a57 | 549.99 | 33 (33%) | left out: overall 3.0 is in the weakest quarter (below 3.3), so not decent |
| realme-16-pro-plus | n/a | 34 (32%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| vivo-v70 | n/a | 35 (32%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| galaxy-a37 | 449.99 | 36 (31%) | left out: overall 2.6 is in the weakest quarter (below 3.3), so not decent |
| galaxy-a17-5g | 199.99 | 37 (31%) | left out: overall 1.4 is in the weakest quarter (below 3.3), so not decent |
| tecno-camon-50-ultra | n/a | 38 (29%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| honor-600 | 749 | 39 (29%) | left out: no overall score yet, so Basis cannot call it decent |
| galaxy-a27 | 349.99 | 40 (29%) | left out: overall 2.1 is in the weakest quarter (below 3.3), so not decent |
| nothing-phone-4a-pro | 499 | 41 (28%) | left out: no overall score yet, so Basis cannot call it decent |
| vivo-v70-fe | n/a | 42 (28%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| infinix-note-60-pro | n/a | 43 (26%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| galaxy-a07 | n/a | 44 (14%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| moto-g-2026 | 199.99 | 45 (12%) | left out: no overall score yet, so Basis cannot call it decent |


#### Stage 5: “battery first, cheap” (all 45 phones)

Before: {} with weights {"battery":2,"value":2}. After: {"cheap":true} with weights {"battery":2}.

| Phone | Price | Rank before (fit) | Rank after (fit) |
|---|---|---|---|
| redmi-note-17-pro-max | 494 | 3 (68%) | 1 (83%) |
| redmi-note-15-pro-plus | 575 | 13 (46%) | 2 (56%) |
| redmi-note-15-pro-5g | 468 | 21 (41%) | 3 (40%) |
| iphone-17e | 599 | 23 (39%) | 4 (39%) |
| moto-g-2026 | 199.99 | 39 (20%) | 5 (39%) |
| nothing-phone-4a-pro | 499 | 40 (19%) | 6 (38%) |
| redmi-note-15-5g | 334 | 14 (46%) | 7 (35%) |
| pixel-10a | 499 | 15 (45%) | 8 (35%) |
| galaxy-s26-fe | 699.99 | 41 (18%) | 9 (35%) |
| galaxy-a37 | 449.99 | 26 (35%) | 10 (29%) |
| galaxy-a57 | 549.99 | 28 (32%) | 11 (29%) |
| galaxy-a27 | 349.99 | 27 (33%) | 12 (21%) |
| galaxy-a17-5g | 199.99 | 11 (47%) | 13 (18%) |
| oneplus-15 | 899.99 | 1 (90%) | left out: about $900, not among the cheapest third (up to $700) |
| xiaomi-17t-pro | 1071 | 2 (75%) | left out: about $1,071, not among the cheapest third (up to $700) |
| xiaomi-17-ultra | 1750 | 4 (64%) | left out: about $1,750, not among the cheapest third (up to $700) |
| iphone-18-pro-max | 1299 | 5 (63%) | left out: about $1,299, not among the cheapest third (up to $700) |
| iphone-17-pro-max | 1199 | 6 (58%) | left out: about $1,199, not among the cheapest third (up to $700) |
| iphone-18-pro | 1199 | 7 (57%) | left out: about $1,199, not among the cheapest third (up to $700) |
| galaxy-s26-ultra | 1299.99 | 8 (57%) | left out: about $1,300, not among the cheapest third (up to $700) |
| iphone-17-pro | 1099 | 9 (53%) | left out: about $1,099, not among the cheapest third (up to $700) |
| xiaomi-17t | 870 | 10 (53%) | left out: about $870, not among the cheapest third (up to $700) |
| galaxy-s26 | 899.99 | 12 (47%) | left out: about $900, not among the cheapest third (up to $700) |
| galaxy-s25-ultra | 1299.99 | 16 (44%) | left out: about $1,300, not among the cheapest third (up to $700) |
| oppo-find-x10-pro-max | n/a | 17 (43%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| oppo-find-x10 | n/a | 18 (43%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| oppo-reno16-pro | 1210 | 19 (42%) | left out: about $1,210, not among the cheapest third (up to $700) |
| pixel-11 | 899 | 20 (41%) | left out: about $899, not among the cheapest third (up to $700) |
| pixel-11-pro-xl | 1299 | 22 (40%) | left out: about $1,299, not among the cheapest third (up to $700) |
| pixel-11-pro | 1099 | 24 (37%) | left out: about $1,099, not among the cheapest third (up to $700) |
| oppo-reno16 | 941 | 25 (36%) | left out: about $941, not among the cheapest third (up to $700) |
| pixel-10-pro-xl | 1199 | 29 (32%) | left out: about $1,199, not among the cheapest third (up to $700) |
| vivo-v70-fe | n/a | 30 (32%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| honor-600-pro | 1226 | 31 (31%) | left out: about $1,226, not among the cheapest third (up to $700) |
| pixel-10-pro | 999 | 32 (31%) | left out: about $999, not among the cheapest third (up to $700) |
| honor-600 | 749 | 33 (27%) | left out: about $749, not among the cheapest third (up to $700) |
| infinix-note-60-pro | n/a | 34 (27%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| realme-16-pro-plus | n/a | 35 (27%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| vivo-v70 | n/a | 36 (25%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| tecno-camon-50-ultra | n/a | 37 (21%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |
| galaxy-s26-plus | 1099.99 | 38 (20%) | left out: about $1,100, not among the cheapest third (up to $700) |
| pixel-11-pro-fold | 1899 | 42 (17%) | left out: about $1,899, not among the cheapest third (up to $700) |
| galaxy-z-flip8 | 1199.99 | 43 (17%) | left out: about $1,200, not among the cheapest third (up to $700) |
| galaxy-z-fold8 | 1899.99 | 44 (17%) | left out: about $1,900, not among the cheapest third (up to $700) |
| galaxy-a07 | n/a | 45 (12%) | left out: no US launch price or official-store price to check against your budget — compare local prices yourself |


## 6. Two new factors: dust and water resistance, peak brightness

**What.** `ip-rating` (levels: no rating 0, IP53 2, IP54 3, IP65 5, IP67 6.5, IP68 8, IP68 with IP69 10; a yes/no feature, so a spec sheet that lists no rating can be "Confirmed absent" with the usual dated note) and `display-peak-brightness` (numeric: 600 nits = 0, 4,500 nits = 10; a measurement, never "Confirmed absent"). Glossary entries (IP rating, nits), Methodology rows, validation rules and Arabic are in.

**Where.** IP rating goes into **Travel** (+10 when evidenced: rain, pools, beaches). Peak brightness goes into **Productivity** (+10 when evidenced: reading the screen outdoors). I did not put brightness in Video even though "video viewing" was a candidate: the Video group is about recording (4K frame rate, log formats, the independent video test) and a bright screen is not recording quality; adding it would also have counted as a third "evidenced factor" and quietly cleared the thin-evidence label on Video without any video evidence.

**Pending changes nothing.** Both are `optional` in the registry: while a phone's entry is pending (every phone today; I did not touch the 45 phone files, so the data pass can fill them without merge conflicts, and a missing entry is treated as Data pending), the factor adds no weight, is not in the coverage denominator, and does not count as a factor. A test removes both factors from the registry entirely and checks that every phone's scores, coverage, factor counts, formulas and explanation sentences are identical with and without them. A second test fills both for a real phone and checks they enter Travel and Productivity (IP68 rates 8, 4,500 nits rates 10) and count as evidenced factors. Validation: a brightness outside 200 to 12,000 nits is refused as a unit mistake; brightness must be a spec, a claim or a measurement; the 100-point weight rule now applies to the core factors, and a stand-in must name a core factor of its own group; the "has no entry" warning is skipped for factors that are optional everywhere. The Confirmed-absent allow-list test now lists `ip-rating` on purpose (and a comment says brightness never belongs there).

**Effect today:** none. Overall, group scores, coverage and every rank are identical to the previous commit (verified byte for byte on all 45 phones).

#### Stage 6: overall, all 45 phones (identical to the previous stage)

The table is the final state of the overall ranking after all six changes; ranks did not move in this commit.

#### Stage 6: overall (unchanged by this stage)

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | v2.5 | v2.6 | Rank v2.5 | Rank v2.6 | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 7.8 | 7.8 | 1 | 1 | 0 |
| oneplus-15 | 899.99 | 7.7 | 7.7 | 2 | 2 | 0 |
| oppo-find-x10-pro-max | n/a | 7.6 | 7.6 | 3 | 3 | 0 |
| iphone-18-pro-max | 1299 | 7.5 | 7.5 | 4 | 4 | 0 |
| galaxy-s26-ultra | 1299.99 | 7.2 | 7.2 | 5 | 5 | 0 |
| oppo-find-x10 | n/a | 7.1 | 7.1 | 6 | 6 | 0 |
| iphone-18-pro | 1199 | 7.0 | 7.0 | 7 | 7 | 0 |
| iphone-17-pro-max | 1199 | 7.0 | 7.0 | 7 | 7 | 0 |
| xiaomi-17t-pro | 1071 | 6.8 | 6.8 | 9 | 9 | 0 |
| iphone-17-pro | 1099 | 6.6 | 6.6 | 10 | 10 | 0 |
| galaxy-s25-ultra | 1299.99 | 6.5 | 6.5 | 11 | 11 | 0 |
| pixel-11-pro-xl | 1299 | 5.8 | 5.8 | 12 | 12 | 0 |
| galaxy-s26 | 899.99 | 5.8 | 5.8 | 12 | 12 | 0 |
| pixel-10-pro-xl | 1199 | 5.4 | 5.4 | 14 | 14 | 0 |
| pixel-11-pro | 1099 | 5.3 | 5.3 | 15 | 15 | 0 |
| xiaomi-17t | 870 | 5.3 | 5.3 | 15 | 15 | 0 |
| oppo-reno16-pro | 1210 | 5.1 | 5.1 | 17 | 17 | 0 |
| pixel-11 | 899 | 5.0 | 5.0 | 18 | 18 | 0 |
| pixel-10-pro | 999 | 5.0 | 5.0 | 18 | 18 | 0 |
| realme-16-pro-plus | n/a | 4.2 | 4.2 | 20 | 20 | 0 |
| galaxy-z-flip8 | 1199.99 | 4.1 | 4.1 | 21 | 21 | 0 |
| oppo-reno16 | 941 | 4.1 | 4.1 | 21 | 21 | 0 |
| vivo-v70 | n/a | 4.1 | 4.1 | 21 | 21 | 0 |
| pixel-10a | 499 | 3.6 | 3.6 | 24 | 24 | 0 |
| redmi-note-17-pro-max | 494 | 3.5 | 3.5 | 25 | 25 | 0 |
| iphone-17e | 599 | 3.4 | 3.4 | 26 | 26 | 0 |
| redmi-note-15-pro-plus | 575 | 3.2 | 3.2 | 27 | 27 | 0 |
| infinix-note-60-pro | n/a | 3.1 | 3.1 | 28 | 28 | 0 |
| galaxy-a57 | 549.99 | 3.0 | 3.0 | 29 | 29 | 0 |
| redmi-note-15-pro-5g | 468 | 2.8 | 2.8 | 30 | 30 | 0 |
| galaxy-a37 | 449.99 | 2.6 | 2.6 | 31 | 31 | 0 |
| redmi-note-15-5g | 334 | 2.4 | 2.4 | 32 | 32 | 0 |
| galaxy-a27 | 349.99 | 2.1 | 2.1 | 33 | 33 | 0 |
| galaxy-a07 | n/a | 1.5 | 1.5 | 34 | 34 | 0 |
| galaxy-a17-5g | 199.99 | 1.4 | 1.4 | 35 | 35 | 0 |
| galaxy-s26-fe | 699.99 | n/a | n/a | - | - |  |
| pixel-11-pro-fold | 1899 | n/a | n/a | - | - |  |
| galaxy-z-fold8 | 1899.99 | n/a | n/a | - | - |  |
| honor-600 | 749 | n/a | n/a | - | - |  |
| honor-600-pro | 1226 | n/a | n/a | - | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | n/a | n/a | - | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | n/a | n/a | - | - |  |

Biggest rank moves: xiaomi-17-ultra 1->1, oneplus-15 2->2, oppo-find-x10-pro-max 3->3, iphone-18-pro-max 4->4, galaxy-s26-ultra 5->5.


## 7. Total effect

### 7a. The finding that frames everything

The overall ordering of the 35 phones that have an overall score **barely changed** when only the scale is held fixed: market before against market now, no phone moves more than two places (table below). The audit was right that the arithmetic was sound. What made the numbers feel unfaithful was (a) the number visitors saw first, (b) what Value meant, (c) how missing evidence was handled in rankings, and (d) how Find my phone treated price. Those are what moved. The table after this section is the visitor-facing one: what a phone page showed before against what every page shows now.

### 7b. The five biggest changes a visitor will see, and whether they are more faithful

1. **Redmi Note 15 5G ($334): 7.1 on its page, rank 14, becomes 2.4, rank 32.** (realme 16 Pro+ 7.7 to 4.2, vivo V70 7.2 to 4.1, Galaxy A27 6.0 to 2.1, Pixel 10a 6.5 to 3.6 follow the same pattern.) The class-scale figure told a visitor a $334 phone was near a $900 flagship; its whole-market overall is 2.4 against OnePlus 15's 7.7. More faithful: the number now means the same thing on the page, the card and in a comparison. The "Among phones at its price" line still tells them it is among the better phones at $334.
2. **Value: iPhone 18 Pro Max rank 31 to 3, Galaxy S26 Ultra 33 to 7, Xiaomi 17 Ultra 35 to 10; Galaxy A17 5G 1 to 2 and Redmi Note 15 5G 3 to 11.** Value stopped being cheapness (r with overall -0.88 to +0.46). More faithful: OnePlus 15 at $900 is now first (10.0), where it used to be 16th.
3. **"Cheapest decent phone": OnePlus 15 ($900) first becomes Redmi Note 17 Pro Max ($494) first**, and "battery first, cheap" no longer returns $900 to $1,750 phones. More faithful, by construction.
4. **"Best phone for video": iPhone 17 Pro Max and iPhone 18 Pro Max (10.0 from two factors) no longer open the list; iPhone 18 Pro (9.7, three factors) does.** 1,054 comparison questions that named a winner now say "not enough evidence". More faithful: the winner is a phone whose video score includes an independent test.
5. **Travel: Galaxy S26 Plus rank 15 to 36, iPhone 18 Pro 6 to 22, iPhone 17e 9 to 25, Pixel 11 Pro XL 14 to 29.** Satellite went from 30% to 15% of Travel (the phones that had it lose their edge) and the endurance anchor moved; S26 Plus also has Travel at 30% coverage now. This is the most debatable policy change, so it is isolated in the Travel table above and easy to reverse (one weight).

### 7c. Decisions, one line each

| Decision | Why |
|---|---|
| One whole-market scale; class read is a labelled second line | A number that changes between pages is dishonest; the class read is still useful. |
| Value = 5 + 2 x (overall - what the price typically buys), leave-one-out, pending without price or overall | Cheap is not good value; judging a phone against a line it helped draw flatters outliers. |
| Capacity 10% beside measured endurance, 40% without; coverage on base weights | Same battery counted twice otherwise; a stand-in must not look like evidence. |
| Travel: SIM 55, endurance 30, satellite 15 | Local SIMs and a long day matter most; satellite is niche. |
| 10/10 marks about 5 to 10% above the best measured, except real ceilings | The leader should read near 9, not 10. |
| Thin = under 3 evidenced factors: labelled, in the overall, never decisive | The overall should not vanish for 28 phones, but a 2-factor score should not win. |
| Ranking trust = min(1, coverage/80, factors/3), shrunk to the catalogue median, ranking only | Removes the 60% cliff; display never changes. |
| "Cheapest" orders by price above a data-derived floor (weakest quarter excluded); "cheap" = cheapest third | Price is an ordering, not one weight in thirteen. |
| New factors optional and in Travel (IP) and Productivity (brightness) | Pending must change nothing; Video is about recording. |
| Overall stays an equal mean of five areas | See below. |

### 7d. What I chose not to change, and why

- **The overall's formula** (equal mean of five areas). Adding Travel, Value or Display to it would move every overall for reasons nobody can check today (no Display group has evidence). New factors enter through Travel and Productivity once evidenced.
- **Imputing pending factors at the median (audit option c).** It would turn "we do not know" into a displayed number. The ranking-only shrinkage in section 4 gets most of the fairness without ever showing an estimate.
- **Software support "no written commitment" is still Data pending**, so Xiaomi 17 Ultra's Productivity (7.8, 75% coverage) still rests on four factors. It is labelled by coverage, and Find my phone shrinks it; the fix is data.
- **Sensor size stays linear in the inch-type** (1/1.3" against 1/1.56" differ by about 2 points; the true area gap is 44%). An area scale would re-score every phone's Photography and is a separate, larger decision.
- **Charging stays linear to 100 W** (a 100 W and 120 W phone tie, as intended).
- **Fit relative to the best in the filtered set (audit 10).** The answer card already explains that a low % under a budget is normal; showing a relative % would make two different phones both read "90%".
- **The `classBest` marks** (used only for the second line) and the price-class boundaries.
- **The 45 phone files.** The 200 MP ultra-wide on OPPO Find X10 Pro Max looks like another lens (flagged); two OPPO phones need an INR rate to be priced.
- **The advisor function is not deployed** (the `_lib` copy and prompt are updated and tested; deploy after merge, per CLAUDE.md, or its scores drift from the site's).

### 7e. Risks to review

- The Value curve is a log fit through 29 phones: least certain below about $350 (Galaxy A17 5G reads 7.6 because the line, fitted from $334 up, expects 0.7), and one new phone moves every Value a little. Value is therefore left out of the changelog.
- Four phones (OnePlus 15, Xiaomi 17 Ultra, Tecno Camon 50 Ultra, Moto G 2026) lose a confident Travel score because their SIM figure is pending.
- Shrinkage lifts thinly evidenced phones that are below average towards average, so a phone with little evidence can outrank a fully evidenced, slightly below-average one in Find my phone (Galaxy S26 FE 37th to 19th for a video-and-photo ask). Deliberate, documented, and one constant (the 80% / 3 factors trust rule) to change.
- Everything visitors see is lower than before. That is the point, but expect the question.
- Arabic text for the new strings is mine; a native reviewer should read the Methodology paragraphs and the thin-evidence wording.
- Intermediate commits pass `test:scoring`, `test:understand`, `test:bestfor` and `tsc`; only the last commit passes `npm run build`, because the changelog snapshot is regenerated once (`npm run changelog`, "Scoring method v2") in the final commit.

#### Total, as a visitor sees it: overall on the phone page before (class scale) and now (whole-market scale), all 45 phones

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | page before | page now | Rank page before | Rank page now | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 8.9 | 7.8 | 1 | 1 | 0 |
| oneplus-15 | 899.99 | 8.7 | 7.7 | 2 | 2 | 0 |
| oppo-find-x10-pro-max | n/a | 8.4 | 7.6 | 3 | 3 | 0 |
| iphone-18-pro-max | 1299 | 8.4 | 7.5 | 3 | 4 | -1 |
| galaxy-s26-ultra | 1299.99 | 8.0 | 7.2 | 6 | 5 | +1 |
| oppo-find-x10 | n/a | 8.0 | 7.1 | 6 | 6 | 0 |
| iphone-18-pro | 1199 | 7.8 | 7.0 | 9 | 7 | +2 |
| iphone-17-pro-max | 1199 | 8.1 | 7.0 | 5 | 7 | -2 |
| xiaomi-17t-pro | 1071 | 7.9 | 6.8 | 8 | 9 | -1 |
| iphone-17-pro | 1099 | 7.8 | 6.6 | 9 | 10 | -1 |
| galaxy-s25-ultra | 1299.99 | 7.4 | 6.5 | 12 | 11 | +1 |
| pixel-11-pro-xl | 1299 | 6.7 | 5.8 | 16 | 12 | +4 |
| galaxy-s26 | 899.99 | 6.8 | 5.8 | 15 | 12 | +3 |
| pixel-10-pro-xl | 1199 | 6.2 | 5.4 | 20 | 14 | +6 |
| pixel-11-pro | 1099 | 6.3 | 5.3 | 19 | 15 | +4 |
| xiaomi-17t | 870 | 6.4 | 5.3 | 18 | 15 | +3 |
| oppo-reno16-pro | 1210 | 5.9 | 5.1 | 23 | 17 | +6 |
| pixel-11 | 899 | 6.0 | 5.0 | 21 | 18 | +3 |
| pixel-10-pro | 999 | 5.8 | 5.0 | 24 | 18 | +6 |
| realme-16-pro-plus | n/a | 7.7 | 4.2 | 11 | 20 | -9 |
| galaxy-z-flip8 | 1199.99 | 4.8 | 4.1 | 32 | 21 | +11 |
| oppo-reno16 | 941 | 4.9 | 4.1 | 31 | 21 | +10 |
| vivo-v70 | n/a | 7.2 | 4.1 | 13 | 21 | -8 |
| pixel-10a | 499 | 6.5 | 3.6 | 17 | 24 | -7 |
| redmi-note-17-pro-max | 494 | 5.6 | 3.5 | 27 | 25 | +2 |
| iphone-17e | 599 | 5.8 | 3.4 | 24 | 26 | -2 |
| redmi-note-15-pro-plus | 575 | 5.8 | 3.2 | 24 | 27 | -3 |
| infinix-note-60-pro | n/a | 5.5 | 3.1 | 28 | 28 | 0 |
| galaxy-a57 | 549.99 | 5.5 | 3.0 | 28 | 29 | -1 |
| redmi-note-15-pro-5g | 468 | 5.5 | 2.8 | 28 | 30 | -2 |
| galaxy-a37 | 449.99 | 4.7 | 2.6 | 33 | 31 | +2 |
| redmi-note-15-5g | 334 | 7.1 | 2.4 | 14 | 32 | -18 |
| galaxy-a27 | 349.99 | 6.0 | 2.1 | 21 | 33 | -12 |
| galaxy-a07 | n/a | 2.8 | 1.5 | 35 | 34 | +1 |
| galaxy-a17-5g | 199.99 | 3.3 | 1.4 | 34 | 35 | -1 |
| galaxy-s26-fe | 699.99 | n/a | n/a | - | - |  |
| pixel-11-pro-fold | 1899 | n/a | n/a | - | - |  |
| galaxy-z-fold8 | 1899.99 | n/a | n/a | - | - |  |
| honor-600 | 749 | n/a | n/a | - | - |  |
| honor-600-pro | 1226 | n/a | n/a | - | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | n/a | n/a | - | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | n/a | n/a | - | - |  |

Biggest rank moves: redmi-note-15-5g 14->32, galaxy-a27 21->33, galaxy-z-flip8 32->21, oppo-reno16 31->21, realme-16-pro-plus 11->20.

#### Total, like for like: whole-market overall before and after all six changes, all 45 phones

Sorted by the new rank. Rank counts only phones with a solid score (ties share a rank).

| Phone | Price | market before | market now | Rank market before | Rank market now | Move |
|---|---|---|---|---|---|---|
| xiaomi-17-ultra | 1750 | 8.9 | 7.8 | 1 | 1 | 0 |
| oneplus-15 | 899.99 | 8.5 | 7.7 | 2 | 2 | 0 |
| oppo-find-x10-pro-max | n/a | 8.4 | 7.6 | 3 | 3 | 0 |
| iphone-18-pro-max | 1299 | 8.4 | 7.5 | 3 | 4 | -1 |
| galaxy-s26-ultra | 1299.99 | 8.0 | 7.2 | 6 | 5 | +1 |
| oppo-find-x10 | n/a | 7.7 | 7.1 | 8 | 6 | +2 |
| iphone-18-pro | 1199 | 7.8 | 7.0 | 7 | 7 | 0 |
| iphone-17-pro-max | 1199 | 8.1 | 7.0 | 5 | 7 | -2 |
| xiaomi-17t-pro | 1071 | 7.6 | 6.8 | 9 | 9 | 0 |
| iphone-17-pro | 1099 | 7.6 | 6.6 | 9 | 10 | -1 |
| galaxy-s25-ultra | 1299.99 | 7.4 | 6.5 | 11 | 11 | 0 |
| pixel-11-pro-xl | 1299 | 6.7 | 5.8 | 12 | 12 | 0 |
| galaxy-s26 | 899.99 | 6.5 | 5.8 | 13 | 12 | +1 |
| pixel-10-pro-xl | 1199 | 6.2 | 5.4 | 14 | 14 | 0 |
| pixel-11-pro | 1099 | 6.0 | 5.3 | 16 | 15 | +1 |
| xiaomi-17t | 870 | 6.2 | 5.3 | 14 | 15 | -1 |
| oppo-reno16-pro | 1210 | 5.9 | 5.1 | 17 | 17 | 0 |
| pixel-11 | 899 | 5.8 | 5.0 | 18 | 18 | 0 |
| pixel-10-pro | 999 | 5.5 | 5.0 | 19 | 18 | +1 |
| realme-16-pro-plus | n/a | 5.1 | 4.2 | 20 | 20 | 0 |
| galaxy-z-flip8 | 1199.99 | 4.8 | 4.1 | 21 | 21 | 0 |
| oppo-reno16 | 941 | 4.8 | 4.1 | 21 | 21 | 0 |
| vivo-v70 | n/a | 4.8 | 4.1 | 21 | 21 | 0 |
| pixel-10a | 499 | 4.3 | 3.6 | 24 | 24 | 0 |
| redmi-note-17-pro-max | 494 | 4.1 | 3.5 | 26 | 25 | +1 |
| iphone-17e | 599 | 4.2 | 3.4 | 25 | 26 | -1 |
| redmi-note-15-pro-plus | 575 | 4.0 | 3.2 | 27 | 27 | 0 |
| infinix-note-60-pro | n/a | 3.9 | 3.1 | 28 | 28 | 0 |
| galaxy-a57 | 549.99 | 3.6 | 3.0 | 30 | 29 | +1 |
| redmi-note-15-pro-5g | 468 | 3.7 | 2.8 | 29 | 30 | -1 |
| galaxy-a37 | 449.99 | 3.2 | 2.6 | 31 | 31 | 0 |
| redmi-note-15-5g | 334 | 3.1 | 2.4 | 32 | 32 | 0 |
| galaxy-a27 | 349.99 | 2.7 | 2.1 | 33 | 33 | 0 |
| galaxy-a07 | n/a | 2.1 | 1.5 | 34 | 34 | 0 |
| galaxy-a17-5g | 199.99 | 2.0 | 1.4 | 35 | 35 | 0 |
| galaxy-s26-fe | 699.99 | n/a | n/a | - | - |  |
| pixel-11-pro-fold | 1899 | n/a | n/a | - | - |  |
| galaxy-z-fold8 | 1899.99 | n/a | n/a | - | - |  |
| honor-600 | 749 | n/a | n/a | - | - |  |
| honor-600-pro | 1226 | n/a | n/a | - | - |  |
| vivo-v70-fe | n/a | n/a | n/a | - | - |  |
| nothing-phone-4a-pro | 499 | n/a | n/a | - | - |  |
| tecno-camon-50-ultra | n/a | n/a | n/a | - | - |  |
| galaxy-s26-plus | 1099.99 | n/a | n/a | - | - |  |
| moto-g-2026 | 199.99 | n/a | n/a | - | - |  |

Biggest rank moves: oppo-find-x10 8->6, iphone-17-pro-max 5->7, iphone-18-pro-max 3->4, galaxy-s26-ultra 6->5, iphone-17-pro 9->10.
- The phone-page score history now mixes older class-scale points with the new whole-market number; the method entry explains the drop, but the sparkline will look like a collapse.
- The advisor function must be deployed after merge (its `_lib` copy and prompt are updated and tested, not deployed), or Ask Basis drifts from the site.
- Browser-only paths were reasoned about, not clicked through: client code that gets the catalogue from /data/matcher.json (Find my phone, upgrade check, live compare, library) now registers it with `ensureMarket` before scoring, because scoring Value throws without a catalogue. If a console shows "Value needs the catalogue", that is the place to look.
- Review fix found late: a budget in pounds or riyals used to skip the cheap and cheapest rules; the price checks now run first, then the cheap/cheapest rules for every phone. Two scenarios cover it.
