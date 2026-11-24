# Synthetic customers for Find my phone, November 2026

Branch `orch/intelligence`. Before state: commit `5a51ce2`, which runs the same code the site ran, with the answer text moved into one function and no visible change. After state: the end of this branch. Catalogue: 47 published phones. Rates: `data/fx.ts` of 20 Nov 2026 (EGP 53.81/$, SAR 3.75/$). Prices: `data/prices.ts` of 20 Nov 2026.

## Method

`scripts/personas.ts` (`npm run personas`, report-only, not in the build) runs every customer exactly the way the page runs them:

```
understand(text, locale) → matchPhones(list, selection, filters, locale) → answerText(...)
```

- **Phone list.** `list` is the one the page loads: `matcherPhonesFor("en")`, or `"ar"` for Arabic, which carries translated factor values. Scores are identical in both.
- **Same words as the card.** `answerText` (`lib/explain.ts`) is now the single source of every sentence the answer card shows, so the report quotes what a visitor reads.
- **When nothing is understood**, the run ranks nothing, as on the page.
- **Price basis per phone.** `matchPhones` itself reports, for each phone, which price the budget was checked against (`MatchResult.budget`). It also gives the rule that left each other phone out (`FilteredOut.kind`). Neither is recomputed in the script.

**What was run**

| Kind | Count | What |
|---|---|---|
| Personas | 36 | Student on an EGP budget, gamer, traveller, photographer, parent buying a first phone, senior, budget buyers in Egypt (15,000 and 25,000 EGP) and Saudi Arabia (1,500 SAR), TikTok creator, work, outdoor worker, compact seeker, iPhone switcher, Samsung loyalist, "no limit", backup phone, battery anxiety, two spec-quoters, a vague "good phone" and two contradictions |
| Arabic phrasings | included in the 36 | Egyptian (7), Gulf (3) and MSA (2), plus English twins, grouped into 8 English/Arabic pairs |
| Slider-only runs | 8 | Each of the 7 priorities at "Most important", plus the five use cases equal |
| Wording variants | 32 | 7 groups of near-identical sentences |

**What is measured for each run:**

- What Basis understood: priorities, filters and notes.
- The top 3: fit, evidence coverage, and whether each area is solid, thin or provisional.
- The explanation lines.
- What was left out, and why.
- The price each budget was checked against.
- Words nothing used.
- A counterfactual: would #1 change if every thin or provisional area told nothing (counted at the market median for every phone)?

To reproduce: `npm run personas -- --json out.json`.

## Results (after this branch's fixes; "before" shown where it differed)

| Persona | Understood | #1 (fit) | Note |
|---|---|---|---|
| Student, 15,000 EGP | productivity 3, battery 2, value 2; ≤ $279 | Galaxy A17 5G (37%) | Only 2 phones are priced under $279; 8 are left out for having no price |
| Gamer (EN and Egyptian AR) | gaming 3 | OnePlus 15 (81%) | Parity holds |
| Traveller | travel 3, productivity 3 ("for work"), battery 2 | OPPO Find X10 Pro Max (79%) | MSA twin: was travel 2 → Pixel 11 Pro Fold; now travel 3 + battery 2 → same #1 |
| Photographer | photography 3 | Xiaomi 17 Ultra (91%) | |
| Parent, first phone | value 2, battery 2, cheapest third | Redmi Note 17 Pro Max (69%) | "tough" ignored |
| Senior (EN and AR) | battery, productivity, value; screen ≥ 6.7″ | OnePlus 15 (80%) | Was two size notes that disagreed (6.5″ and 6.7″); now one |
| 15,000 EGP, "best phone" | all-rounder ≤ $279 | Galaxy A17 5G (**18%**) | Every area shown 0.4–2.5/10 |
| 25,000 EGP camera + battery (EN and AR) | photo 2, battery 2 ≤ $465 | Redmi Note 15 5G (30%) | 5 ranked, all checked against a dollar price converted to pounds (US launch prices, plus the Redmi Note 15 5G at its UK launch price) |
| 1,500 SAR | all-rounder ≤ $400 | Redmi Note 15 5G (27%) | |
| TikTok creator | photo 3, video 3 | iPhone 18 Pro (90%) | "selfie" never isolated (no front-camera data) |
| Work | productivity 3, battery 2 | OPPO Find X10 Pro Max (76%) | |
| Outdoor worker | before: productivity 2 ("work") → Xiaomi 17 Ultra, Pixel 11 Pro Fold, then Galaxy Z Fold8 (IP48, not dust-tight) | after: all-rounder + IP67 or better → Xiaomi 17 Ultra (77%) | 10 phones left out with "rated IP64, below IP67" or "not on file" |
| Compact (EN and Gulf) | all-rounder, screen ≤ 6.4″ | iPhone 18 Pro (69%) | Battery thin on #1 |
| iPhone switcher | photo 3, Apple out | Xiaomi 17 Ultra (91%) | |
| Samsung loyalist | all-rounder, Samsung only | Galaxy S26 Ultra (71%) | |
| No limit / vague "good phone" | all-rounder | Xiaomi 17 Ultra (77%) | |
| Backup phone | all-rounder, cheapest third | Galaxy S26 FE (48%) | Video provisional (10.0 at 35%); "calls", "WhatsApp", "backup" ignored |
| Battery anxiety | battery 3 | OPPO Find X10 Pro Max (87%) | No US price for #1 and #2 |
| "120Hz and 5000mAh" | before: nothing ("tell me more"); after: battery 2, gaming 1 | OPPO Find X10 Pro Max (80%) | |
| "8GB RAM, 256GB, 45W" | productivity 2, battery 2 | OPPO Find X10 Pro Max (78%) | |
| Cheapest + best camera | cheapest decent, photo 3 | Redmi Note 17 Pro Max (21%) | Ordered by price, as designed |
| "Flagship camera under $300" | photo 2, ≤ $300 | Galaxy A17 5G (13%) | Before, it also said "Price is no object" next to the $300 limit |
| Egyptian "for mum" (موبايل لماما) | before: nothing; after: someone older | OnePlus 15 (79%) | |
| Gulf camera + battery, 2,000 SAR | before: nothing but the budget (all-rounder) → Honor 600 (38%) | after: photo 3, battery 3 → Redmi Note 17 Pro Max (52%) | |
| MSA camera + battery, 2,000 SAR | before: photo 3, battery 3, **value 3** (from بسعر) | after: photo 3, battery 3 → Redmi Note 17 Pro Max (52%) | |
| English camera + battery, 2,000 SAR | photo 3, battery 2 | Nothing Phone (4a) Pro (47%, **evidence 40%**) | Wins on a provisional camera score |
| Slider runs | photography / video / gaming / battery / productivity / travel / value / all | Xiaomi 17 Ultra / iPhone 18 Pro / OnePlus 15 / OPPO X10 Pro Max / Xiaomi 17 Ultra / Pixel 11 Pro Fold / OnePlus 15 (100%) / Xiaomi 17 Ultra | |

**Who wins.** Across the 44 runs, #1 is OnePlus 15, OPPO Find X10 Pro Max and Xiaomi 17 Ultra in 8 each, then Galaxy A17 5G, Redmi Note 17 Pro Max, Redmi Note 15 5G and iPhone 18 Pro in 4 each.

**Who never appears.** 22 of 47 phones are never in any top 3, including:

- all four OPPO Reno and Honor 600 Pro mid-rangers;
- iPhone 17, iPhone 17e and iPhone 17 Pro Max;
- Pixel 10 Pro and Pixel 10 Pro XL, Pixel 11 and Pixel 11 Pro;
- Galaxy A57 and S26 Plus;
- every phone without a price (vivo V70 and V70 FE, Tecno Camon 50 Ultra, Infinix Note 60 Pro, realme 16 Pro+, Galaxy A07).

**Budgets respected.** 0 violations in 11 budget runs and 32 tests.

## Findings, ranked by impact

1. **The Egyptian budget buyer is mostly answered with phones Basis cannot price locally, and is not told so on the card.**
   - Basis tracks official-store prices for only 4 phones in Egypt, all Galaxy S26 models from 45,950 EGP. Every EGP budget under that was checked against a dollar launch price converted at 53.81 EGP/$ (a US launch price, or another country's official launch price already converted to dollars): in 9 of 9 EGP runs, every ranked phone (0 at a store price).
   - The 8 phones with no price are left out of every budget, cheap and cheapest search. Several of them are exactly the budget phones people in Egypt shop for: Galaxy A07, Infinix Note 60 Pro, Tecno Camon 50 Ultra, realme 16 Pro+, vivo V70 and V70 FE.
   - Before this branch, this was visible only in the collapsed "How this % is calculated" list.
   - **Now:** the card says which price decided the budget, gives the local figure ("compared with its US launch price, $200, about 10,762 EGP at the 2026-11-20 rate; prices in Egypt are often higher"), shows how many phones were checked each way, and names the phones left out for having no price.
2. **A budget buyer reads numbers that look like failure.**
   - "Best phone under 15,000 EGP" answers Galaxy A17 5G at **18% fit**, with Photography 0.4, Video 1.4, Gaming 0.9, Battery 1.8 and Productivity 2.5 out of 10.
   - The card does say "a lower % at this price is normal", but a novice reads 0.4/10 for the camera of the best phone they can afford as "terrible". The "Among phones at its price" line exists only on phone pages.
   - Not changed (it is presentation policy from scoring v2): see proposal A.
3. **The page contradicted itself about thin evidence.**
   - A provisional area's reason said "so this isn't counted" directly under a note saying it was counted, pulled towards the typical phone. Thin scores (Video for 36 of 47 phones) carried no "based on N of M factors" on the card, although SCORING-V2 §4a promised it for the Find my phone reasons.
   - **Now:** the reason says what the fit counts ("so the fit counts it as 5.3, pulled towards the typical phone"). Thin scores carry "based on 2 of 3 factors" and, when the ranking shrinks them, "Counted as X because it rests on N of M factors". Runners never name a thin score as their strength.
4. **Thin or provisional evidence near the top.**
   - In 6 runs the top pick has a thin or provisional area among the chosen ones. Most visible: the English "great camera + long battery, 2,000 SAR" goes to Nothing Phone (4a) Pro, with 40% of the selected weight on solid evidence. Its camera is provisional 5.5 at 50% coverage and counts 5.3. The runner-up, Redmi Note 17 Pro Max, has a fully evidenced 1.4 camera.
   - That is the documented neutral prior: unknown counts as roughly typical. The counterfactual winner changed in 1 run before the fixes (Gulf → Honor 600, whose provisional Video decided a tie) and in 0 after.
   - See proposal B.
5. **Arabic parity was broken by morphology, not vocabulary.**
   - Before:
     - Gulf "كاميرته قوية وبطاريته تطول" was not understood at all ("its camera … its battery").
     - MSA "كثيرًا" (with tanween) lost its strength.
     - "بسعر أقل من" raised Value to "Most important".
     - The same camera + battery request gave **three different #1s** in Gulf, MSA and English.
   - After: Gulf and MSA agree (photo 3, battery 3 → Redmi Note 17 Pro Max). English still reads photo 3, battery 2 → Nothing Phone (4a) Pro.
   - That last difference comes from clause splitting. English splits on "and"; Arabic keeps "ممتازة وبطارية" in one clause. An existing test (`عايز موبايل كاميرا ممتازة وبطارية…` → battery 3) fixes the Arabic reading, so it was left alone. See proposal D.
6. **The outdoor worker was misread.** "I work outdoors on construction sites, waterproof, dust and rain" became Productivity from the word "work". Before, the answer was Xiaomi 17 Ultra, Pixel 11 Pro Fold and Galaxy Z Fold8; the Z Fold8 is rated IP48, which is not dust-tight. Water resistance was ignored, although 45 of 47 phones have an evidenced IP rating. **Now:** a new IP67-or-better filter (see "Changes").
7. **Words ignored, still open.** Each is noted for later; none decides an answer today.
   - "tough" and "rugged" (rugged now feeds the IP filter);
   - "simple" and "easy to use" (nothing is scored for simplicity);
   - "selfie" (no front-camera factor);
   - "calls", "WhatsApp" and "backup";
   - Gulf "يجي في اليد" (the size word already hit);
   - Egyptian "بالكتير" ("at most"; the budget is still read).
8. **Instability.**
   - 6 of 7 wording groups give one winner. These include "best phone under 25000 EGP / 25,000 pounds / 25k EGP / up to 25,000 LE" and five Arabic "best camera" phrasings.
   - The exception is the budget edge. "good camera under 25,000 EGP" gives Galaxy A37 (27%). 25,200 EGP gives Redmi Note 15 Pro 5G (31%), because its $468 launch price sits $3 over the converted limit of $465.
   - With a converted price and a rate that moves daily, a phone can enter or leave a budget from one day to the next. See proposal C.
9. **Weights differ by wording more than results do.** "student" vs "طالب" gives productivity 3 vs 2 (the English has "need" as a strength word). "for work" inside "I travel a lot for work" adds Productivity 3. Neither changes #1 here.
10. **Report-only UI issue.** When the box understands nothing, `NeedFinder` does not apply it. The box asks "Tell me a bit more" while the card still shows the previous answer.

## Review round 1 (fixes after the first merge)

| Issue | Before | After |
|---|---|---|
| Converted launch prices | Redmi Note 17 Pro Max (RM1,999 converted) was "compared with its US launch price $494"; the split counted every non-local price as "converted US launch" | A separate `converted-launch` kind: "its official launch price in another country, 1,999 MYR, converted to $494"; the split counts store, US launch, converted launch and converted store prices separately (Gulf 2,000 SAR: 1 / 6 / 3 / 0) |
| Negated water asks | "I don't need waterproof", "waterproof doesn't matter", "مش محتاج ضد المية" set the IP67 filter | No filter: checked clause by clause with the same negation test |
| Everyday water words | "pool", "beach", bare "rain"/"dust", التراب, الغبار, المطر set the hard filter | Only explicit protection words do; places and weather add a hint |
| Heat and lag | "overheats when charging", "heats up in the sun", "البطارية بتسخن", "no games… must not lag" all gave Gaming 3 | Heat or cross-clause lag count for Gaming only when a game is named and not negated or played down; "no games" is a negation |
| Arabic formula | Forced LTR scrambled the Arabic words on /ar/find-my-phone/ | Follows the page direction in an isolated run |

Persona results after round 1: no persona's winner or priorities changed; the earlier win count (Xiaomi 17 Ultra 9, OnePlus 15 7) was taken before the gamer's "doesn't lag" fix and is corrected to 8 each above; 0 budget violations; every persona understood.

## Round 3: Adam's decisions and Egyptian store prices

- **Provisional never #1** (proposal B) and **"Among phones at its price"** (proposal A): applied, see the proposals below.
- **Water filter:** kept as is.
- **Egyptian official-store prices (proposal E).** Basis now reads Samsung Egypt's buy pages for the Galaxy S25 Ultra, Z Fold8, A57 and A37, with the price script's own reader. That takes Egypt from **4 to 8 priced phones**, and the Saudi A57 and A37 take Saudi Arabia from 14 to 16. One `npm run prices` run read 24 of 24 pages.
- **What did not work, and why:**
  - **Samsung Egypt Galaxy A07, A17 5G and A27 (priced 24 Nov).** No buy page exists (404). Each product page carries one EGP offer for the model code in its own address, and the page's buying-options table gives that code's storage (and RAM for the A07 and A27). `samsungProductPrice` in `lib/offers.ts` prices them only when the offer's url, the model name, the table and the storage in the address all agree: A07 128 GB / 6 GB 11,700 EGP, A17 5G 256 GB 23,850 EGP, A27 256 GB / 8 GB 26,800 EGP. 11 Egyptian phones now have a store price. The Supabase `prices` function needs redeploying with the new `_lib/offers.ts` so the daily history records them.
  - **Galaxy Z Flip8 (Egypt):** no buy page.
  - **OPPO Egypt:** sells through oppostore.com, which is not an approved store domain and has no reader. Its `oppo.com/eg` product paths 404.
  - **Honor Egypt:** no store (`honor.com/eg-en` 404).
  - **Apple:** no online store in Egypt.
  - **Xiaomi, realme, vivo, Infinix and Tecno:** no reader exists, so none could be added without a new parser in the shared file.
- **EGP personas after the change.**
  - At 15,000 and 20,000 EGP nothing changes: none of the newly priced phones is that cheap.
  - At 25,000 EGP the Galaxy A37 now drops out: it was checked against its real Samsung Egypt price (31,360 EGP), where it used to pass on its $450 US launch price. 4 phones are ranked instead of 5. That is the honest result, and the card says it.
  - "good camera under 40,000 EGP" ranks 12 phones, 2 of them checked against an Egyptian store price.
  - "best phone under 70,000 EGP" ranks 34 phones, 6 of them checked against an Egyptian store price.

## Changes made on this branch (no weight, rubric, score or ranking rule changed)

- `lib/explain.ts`:
  - `answerText()`, the one source of the card's sentences;
  - honest provisional and thin wording;
  - budget-basis, budget-split and "no price" lines.
- `lib/matcher.ts`:
  - `MatchResult.budget` and `FilteredOut.kind`;
  - pounds and riyals reasons given in that currency (and جنيه/ريال in Arabic);
  - the `waterproof` filter.
- `components/AnswerCard.tsx`:
  - renders `answerText`;
  - the stretch suggestion is "a phone the budget left out", not a dollar comparison, which was wrong when a store price decided;
  - the "IP67 or better" chip.
- `lib/understand.ts`:
  - Arabic tashkeel and tatweel are ignored; possessives (كاميرته, بطاريته, شاشتها) match;
  - new words: وايد and كثيرا ("a lot"); لماما and لبابا ("for mum/dad"); ميهنجش, يعلق and يسخن ("lags", "heats up"); lag and overheat;
  - "work outdoors" no longer sets Productivity;
  - a bare "price"/سعر beside a typed budget no longer sets Value;
  - "flagship" means no limit only without a budget;
  - spec figures (mAh → Battery 2, Hz → Gaming 1, RAM → Productivity 2) each come with a note;
  - one size note instead of two;
  - a dirham budget says Basis tracks no store prices in dirhams.
- **New filter — kept as is (Adam's decision, round 3).** Explicit protection words ("waterproof", "water-resistant", "IP68", "rugged", "ضد المية", "ضد الغبار"), in a clause that does not negate them, keep only phones whose maker's IP rating is evidenced at IP67, IP68 or IP69. Today that is 37 of 47 phones. The others are left out with "rated IP64, below IP67" or "IP rating not on file yet". It is a filter like screen size, never a weight. Places and weather ("pool", "beach", "rain", "dust", "المطر", "البحر") only add a hint.
- `app/matcher.css` and `views/FindMyPhoneView.tsx`: the "No black boxes" table fits a 390 px screen, and "Photography" no longer breaks mid-word.
- **Tests.** `scripts/test-understand.ts` has a new block covering every gap above. `scripts/test-matcher-scenarios.ts` now has 32 scenarios. Its universal properties check the IP limit, budget-basis lines, the unpriced line, currency-correct reasons and the absence of "isn't counted".

## Proposals — not applied, for Adam to decide

- **A. "Among phones at its price" in the answer — decided by Adam (add it), applied in round 3.**
  - Under the price, the best match now shows the phone page's own labelled line, "Among phones at its price: X/10, rank N of M", from `classStanding` in `lib/scoring.ts` (existing wording and Arabic). The fit % and every score stay on the whole-market scale; the scoring test that forbids class-scale surfaces still passes.
  - Effect today: "best phone under 15,000 EGP" reads Galaxy A17 5G, 18% fit, then "Among phones at its price: 2.8/10, rank 3 of 4". That is honest rather than flattering: it is the best Basis can price under that budget, not the best in its class.
- **B. Provisional never #1 — decided by Adam ("Never #1"), applied in round 3.**
  - Stricter than proposed: no margin. The best match is the first phone in fit order whose fit leans on no provisional area. Phones above it stay in the list, next in line, labelled "provisional: … (under 60% of the evidence)", and the card says why the higher fit is not first. The fit order itself is unchanged; "cheapest decent" is ordered by price and is unaffected.
  - Effect today: Redmi Note 17 Pro Max (46%) is #1 for "great camera and a long-lasting battery under 2000 riyals"; Nothing Phone (4a) Pro (47%, provisional camera) is listed second with the reason.
- **C. Budget tolerance and a near-miss line (proposal — not applied).**
  - When a budget is checked against a converted price, show phones within 3% over it as "just over your budget at today's rate" instead of dropping them.
  - Expected effect: the 25,000 vs 25,200 EGP flip becomes one stable list with a labelled near miss.
- **D. Clause scoping for Arabic "و" (proposal — not applied).**
  - Treat a word-initial و before a known keyword as a clause break, as English "and" is.
  - Expected effect: the remaining English/Arabic weight difference (battery 2 vs 3) disappears.
  - It needs the existing test "كاميرا ممتازة وبطارية → battery 3" to be re-decided, so it is not done here.
- **E. Data, not code (proposal).**
  - Prices for the 8 unpriced phones would put most Egyptian budget models back into budget answers. Options: official launch prices from press releases with `pricing.converted`; INR for the two OPPO models; official-store pages in `data/price-sources.ts`.
  - More Egyptian official-store pages would replace converted US prices with real ones.
  - Neither is possible in a no-new-figures run.
- **F. Value hint (proposal).** The slider hint for Value says "US launch price". Since v2, Value means "score for the price". Suggested hint: "Score against what its price usually buys".
