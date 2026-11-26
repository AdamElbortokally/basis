# Data audit, November 2026

`scripts/audit-data.ts` (`npm run audit:data`) is report-only: it is not part of the build, changes nothing and exits 0. It ran on 47 published phones at the end of branch `orch/intelligence` and returned 86 findings in 6 checks.

Checks that returned **nothing**:

- a source id cited but missing from `sources`;
- evidence resting on a source marked `unavailable`;
- official evidence whose source publisher is not the maker (brand names matched loosely);
- an independent measurement published by the maker;
- `reportedBy` that does not match the evidence type;
- Data pending with a measure, source or date set;
- display size disagreeing between `identity`, the `display-size` factor and the spec row;
- weight disagreeing between `identity` and the spec row;
- the launch-price factor disagreeing with `pricing.launchPriceUSD`.

## What was changed

1. **Arabic** (`data/phones-ar/`): the 20 sentences on 10 phones that still showed in English are translated. Every figure is identical, which `check-i18n` verifies. The "not translated yet" warning is gone.

   | Phone | Sentences | What they are |
   |---|---|---|
   | Galaxy A27 | 1 | IP64 |
   | Honor 600 | 1 | brightness pending |
   | Honor 600 Pro | 1 | brightness pending |
   | vivo V70 FE | 3 | IP and brightness |
   | Tecno Camon 50 Ultra | 2 | IP |
   | vivo V70 | 3 | IP and brightness |
   | Infinix Note 60 Pro | 2 | brightness |
   | realme 16 Pro+ | 4 | IP and brightness |
   | Moto G 2026 | 2 | brightness |
   | Pixel 10 Pro | 1 | the telephoto note, see finding 1 |

2. **Evidence labels: none changed.** No finding meets the bar of "the rules unambiguously require Data pending". So no phone file, score or changelog entry moved on this branch.

## Findings, ranked (report only)

1. **Pixel 10 Pro: a drawing note overwrote the telephoto note.**
   - Commit `1c6bc78` ("Parametric phone drawings…") replaced `factors.telephoto-optical-zoom.note`. Before, it read: "Google's "Pro Zoom up to 100x" is digital/processed zoom and is not counted". Now it is a paragraph about how the camera bar was drawn.
   - The illustration block already has its own note, so this is a copy mistake. The phone page now explains the 5x zoom with drawing notes.
   - Fix (data owner): restore the original sentence. Its Arabic is still in `data/phones-ar/pixel-10-pro.ts`, so it matches again at once. The Arabic line added on this branch for the drawing paragraph can then be removed.
2. **Galaxy S26: "software support 7" rests on security updates only.**
   - The factor is defined as "years of OS + security updates committed in writing". Samsung's release, as read, states 7 years of security updates. The 7 OS upgrades come only from Notebookcheck and GSMArena, and the note says so.
   - Whether "7 years of security updates" satisfies the definition is a rule question, so it is left for Adam. If OS upgrades must be in writing, the factor becomes Data pending, with the reported figure in the note.
3. **The priced configuration is not the base configuration on 3 phones.**
   - Redmi Note 17 Pro Max is priced as 8GB/256GB; base storage is 128 GB.
   - Redmi Note 15 5G is priced as 8GB/256GB; RAM is 6 GB and storage 128 GB.
   - OPPO Reno16 is priced as 8GB/512GB; storage is 256 GB.
   - Each price is an official launch price in another currency, converted. The market may sell only that configuration. But Value then compares a higher configuration's price with base-model scores, which makes these three phones look slightly worse value than their true base model.
   - Fix (data owner): either note "only configuration sold at launch in that market" or find the base price.
4. **Peak brightness "local peak" figures are scored on some phones, held back on others.**
   - vivo V70 FE scores 1,900 nits "local peak". vivo V70 (5,000), realme 16 Pro+ (6,500) and Infinix Note 60 Pro (4,500) are held back with "the saturation test fails until the rubric range is widened". Honor 600 Pro is held back as "not comparable".
   - The rubric note says figures of 4,500 or more are "not comparable" (single-window or lab claims). The phone notes instead cite a failing test as the reason.
   - Suggest one wording that names the rubric's rule rather than the test, and a decision on whether a sub-4,500 "local peak" is comparable to an HBM figure.
5. **20 "official" factors carry notes that mention GSMArena or press reports.** All 20 were reviewed by hand. In each, the scored figure is the maker's, and the third-party figure is context, a regional variant or a review "con".
   - Examples: eSIM by region (iPhone 18 Pro, iPhone 17 Pro, Pixel 11 Pro, Galaxy A27 and A57); Nothing Phone (4a) Pro 4K at 30 fps, official, with GSMArena's 60 fps noted and not scored; Galaxy S26 launch price.
   - None is an unmarked unverified value. Galaxy S26's launch price cites Android Authority and TechRepublic in the note, but the scored source is Samsung's own US page.
6. **60 sources are never cited by id.** Spread over 25 phones, these are mostly GSMArena review "verdict" pages, the Saudi and Egyptian spec pages, and launch-news articles. They are named in prose (verdicts, regional notes, availability), not in a `sourceId`.
   - Not a rule break, because every listed source must be opened and real.
   - But a source nobody cites by id cannot be checked by `validate`. Either cite them where their facts appear, or drop them from `sources`.
7. **Tecno Camon 50 Ultra release date has month precision only.** It reads `released: "2026-03"` against `announced: "2026-03-02"`. String order makes it look released before it was announced; it is a precision gap, not a contradiction.
8. **Moto G 2026 has no video evidence** (the validate warning). Video stays unscored, and the phone has no overall score.

## What the audit does not check

- Whether a URL still shows the figure. That needs a person to open it, as the rules require.
- Prices in `data/prices.ts`.
- Illustrations.
- Arabic meaning beyond figures. A native reader should review this branch's Arabic, as the v2 notes ask for the methodology text.
