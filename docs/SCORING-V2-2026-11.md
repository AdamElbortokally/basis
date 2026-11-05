# Scoring method v2, November 2026

This document records every change in the scoring v2 pull request, why it was made, and what it did to the 45 phones. It acts on `docs/SCORING-AUDIT-2026-11.md`. Adam delegated the policy decisions; each one is justified here so it can be reviewed and reversed independently. Every change is its own commit, and each commit's rank table is below.

Rules that did not move: nothing is invented, scores are computed only in `lib/scoring.ts` from `lib/rubrics.ts`, no validation was weakened, no pending figure was filled in. The 45 phone files were not touched.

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
