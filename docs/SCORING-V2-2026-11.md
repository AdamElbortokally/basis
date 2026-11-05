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
