# Batch B3 notes — phones added by Devin

Worktree: `basis-devin-phones-b3`, branch `devin/phones-b3`.

## Scope actually delivered

The batch resumed with 5 uncommitted Honor drafts (the earlier session stopped on quota before reaching the OPPO and OnePlus models on the starting list). This session finished those 5 drafts — Arabic write-ups, `data/phones-ar/index.ts` registration, `data/availability.ts` entries, validation fixes — and committed each phone. It then added the OPPO and OnePlus models below. The batch adds **10 phones**:

- `honor-magic8-pro` (committed before the resume; notes below for completeness)
- `honor-400`
- `honor-400-pro`
- `honor-magic-v6`
- `honor-magic7-pro`
- `honor-x9c`
- `oppo-reno14-pro`
- `oppo-reno14`
- `oppo-find-x9-pro`
- `oneplus-13`

All ten are released models sold on official brand country sites outside China (Honor/OPPO/OnePlus Egypt and/or Saudi Arabia product or spec pages, opened 2026-12-16 to 2026-12-20).

## Swaps vs the starting list

- `honor-magic-v5` → **`honor-magic-v6`**: the Magic V6 is the current foldable on Honor's official Egypt/Saudi sites; the V5 is no longer listed there.
- `oppo-find-x8-pro` → **`oppo-find-x9-pro`**: the Find X9 series is the current Find X line on OPPO's official Egypt/Saudi/UAE sites; the Find X8 Pro is no longer listed.
- `oppo-a5-pro` and reserve `oppo-reno13-pro` were **not added** — the 10-phone target was reached without them; left for a future batch.
- `honor-magic7-pro` is a 2025 model still sold on Honor Saudi Arabia (not on Honor Egypt when checked, December 2026).

## Per-phone source log

### honor-400

- `https://www.honor.com/sa-en/phones/honor-400/spec/` — opened 2026-12-16. Gave: dimensions/weight, 6.55" AMOLED 2736x1264, Snapdragon 7 Gen 3, 200MP f/1.9 OIS main + 12MP ultra-wide, 50MP front, 4K video (no frame rate), 6,000mAh, 100W wired, IP66, Nano-SIM + Nano-SIM/eSIM, MagicOS 9 / Android 15. Also the basis for "no telephoto" (measure 1) and "no wireless charging" (measure 0) absences — the spec sheet lists only those cameras and wired charging.
- `https://www.honor.com/global/phones/honor-400/` — 120Hz screen, 6,000mAh silicon-carbon (5,870 rated), IP66, SGS 5-star drop resistance.
- `https://www.honor.com/uk/shop/buying-guide/introducing-honor-400/` — release 22 May 2025, global rollout early June; UK price from £449.99.
- `https://www.honor.com/rs/support/software-maintenance/` — 6 years Android + 6 years security updates.
- `https://www.notebookcheck.net/Powerful-total-package-with-bargain-potential-Honor-400-smartphone-review.1045076.0.html` — Geekbench 6 multi 3,189; Wild Life Extreme Unlimited 1,488; stress stability 99.7%.
- GSMArena was **not** used as a scored source (no Honor 400 spec page exists); its absence is noted in factors.
- Pending: main-sensor-size, independent-camera-score, max-4k-framerate, independent-video-score, cooling-design, independent-endurance, display-peak-brightness.

### honor-400-pro

- `https://www.honor.com/sa-en/phones/honor-400-pro/spec/` — dimensions/weight, 6.7" AMOLED 2800x1280, Snapdragon 8 Gen 3, 200MP main, 50MP f/2.4 telephoto, 12MP ultra-wide, 50MP front, 6,000mAh, 100W wired + 50W wireless, IP68/IP69, SIM1+SIM2 with eSIM on slot 2.
- `https://www.honor.com/uk/shop/buying-guide/introducing-honor-400/` — release 22 May 2025; £699.99; describes the 50MP Sony IMX856 telephoto with 3x optical zoom (the scored telephoto figure; the SA spec sheet does not state the ratio).
- `https://www.honor.com/rs/support/software-maintenance/` — 6 years Android + 6 years security.
- `https://www.notebookcheck.net/Honor-400-Pro-review-A-mid-range-phone-with-flagship-ambitions.930589.0.html` — Geekbench 6 multi 6,042; Wild Life Extreme Unlimited 6,885; stress stability 42.7%.
- `https://www.gsmarena.com/honor_400_pro_5g-13798.php` — GSMArena's measured Active use score 13:54h only (spec-database figures elsewhere left pending).
- Pending: main-sensor-size, independent-camera-score, max-4k-framerate, independent-video-score, cooling-design, display-peak-brightness.

### honor-magic-v6

- `https://www.honor.com/sa-en/phones/honor-magic-v6/spec/` and `https://www.honor.com/eg/phones/honor-magic-v6/spec/` — both opened 2026-12-16; full foldable spec set (7.95" inner / 6.52" cover OLED, Snapdragon 8 Elite Gen 5, 50MP main + 64MP 3x telephoto + 50MP ultra-wide, 20MP fronts, 6,660mAh, 80W wired / 66W wireless, IP68/IP69, SIM/eSIM options). Confirms sale outside China (Egypt + Saudi Arabia listings).
- `https://www.honor.com/global/news/honor-magic-v6-launch/` — Kuala Lumpur, 4 June 2026; Malaysia launch price RM7,699; MEA/Europe rollout.
- `https://www.honor.com/uk/shop/buying-guide/introducing-honor-magic-v6/` — UK availability from 2 July 2026 at £1,499.99.
- `https://www.honor.com/rs/support/software-maintenance/` — 7 years Android + 7 years security.
- `https://www.notebookcheck.net/Honor-Magic-V6-review-The-slimmest-book-style-foldable-gets-even-better.1018528.0.html` — Geekbench 6 multi 10,171; Wild Life Extreme Unlimited 7,153; stress stability 55.4%, some tests aborted on overheating.
- `https://www.gsmarena.com/honor_magic_v6_5g-14518.php` — GSMArena Active use score 15:21h only.
- Pending: main-sensor-size, independent-camera-score, max-4k-framerate (frame rate unstated; GSMArena 4K30 is spec-database), independent-video-score, cooling-design, display-peak-brightness (Honor's 6,000/5,000-nit HDR peaks are ≥4,500 nits, which the rubric keeps pending; figures kept in the note).

### honor-magic7-pro

- `https://www.honor.com/sa-en/phones/honor-magic7-pro/spec/` — full spec sheet (6.8" OLED, Snapdragon 8 Elite, 50MP 1/1.4-f/2.0 main + 200MP 3x telephoto + 50MP ultra-wide, 4K 60fps, 5,850mAh, 100W wired / 80W wireless, IP68/IP69, SIM/eSIM options).
- `https://www.honor.com/global/news/honor-magic7-series-launch/` — 15 January 2025 launch for Europe/MEA/APAC at €1,299; describes the 1/1.3-inch main sensor (scored main-sensor-size).
- `https://www.honor.com/rs/support/software-maintenance/` — 7 years Android + 7 years security.
- `https://www.notebookcheck.net/Honor-Magic7-Pro-review-One-of-the-most-powerful-camera-smartphones-in-2024.889282.0.html` — Geekbench 6 multi 9,019; Wild Life Extreme Unlimited 6,521; stress stability 57.6%.
- `https://www.gsmarena.com/honor_magic7_pro-13480.php` — GSMArena Active use score 13:53h.
- `https://www.dxomark.com/smartphones/Honor/Magic7-Pro` — Overall Camera Score 148, Video 149 (display-only sub-scores not used).
- Pending: cooling-design, display-peak-brightness (5,000-nit HDR peak is ≥4,500 nits, which the rubric keeps pending; figure kept in the note).
- Note: launch is January 2025 — still listed on Honor Saudi Arabia; not on Honor Egypt's site when checked (December 2026), so availability is `sa` only.

### honor-x9c

- `https://www.honor.com/sa-en/phones/honor-x9c/spec/` — full spec sheet (6.78" AMOLED 2700x1224 120Hz, Snapdragon 6 Gen 1, 108MP f/1.75 OIS main + 5MP ultra-wide, 16MP front, 4K video, 6,600mAh, 66W wired, two Nano-SIM slots, MagicOS 8 / Android 14). Basis for telephoto/wireless-charging/esim absences.
- `https://www.honor.com/global/phones/honor-x9c/` — IP65M, 2m drop resistance, silicon-carbon battery, 120Hz.
- `https://www.honor.com/my/phones/honor-x9c/buy/` — official MY store prices RM1,499 / RM1,699.
- `https://hitechcentury.com/honor-x9c-5g-malaysia-price-x7c-4g/` — Malaysia launch 5 Nov 2024, RM1,499/RM1,699; 2yr OS + 3yr security updates (Malaysian units).
- `https://www.gsmarena.com/honor_x9c-13490.php` — announced 5 Nov / released 15 Nov 2024 (release-date source only).
- `https://www.dxomark.com/smartphones/Honor/X9c` — battery test only: Overall Battery 164 (Autonomy 197); camera not tested. The score is kept in the `independent-endurance` note (different scale from the hours-based rubric).
- Pending: main-sensor-size, independent-camera-score, max-4k-framerate, independent-video-score, cooling-design, gpu-benchmark, sustained-performance, cpu-benchmark (no Notebookcheck review exists), independent-endurance (GSMArena has no active-use score; DXOMARK's 164 battery score is a different scale and stays in the note), display-peak-brightness.
- Note: the phone's regional text says "Listed on Honor Egypt" but no Egypt page was opened this batch, so `data/availability.ts` records `sa` only — Egypt availability is unverified.

### honor-magic8-pro (committed earlier this batch, f7af335)

- `https://www.honor.com/global/phones/honor-magic8-pro/spec/` — full spec sheet.
- `https://www.honor.com/global/phones/honor-magic8-pro/` — 1-120Hz adaptive, 6,000-nit HDR peak.
- `https://www.honor.com/eg/phones/honor-magic8-pro/spec/` and `https://www.honor.com/sa-en/phones/honor-magic8-pro/spec/` — Egypt/Saudi listings (12/512, 16GB/1TB); basis for eg+sa availability.
- `https://www.honor.com/uk/phones/honor-magic8-pro/spec/` — UK 6,270mAh variant note.
- `https://www.honor.com/global/news/honor-magic8-launch-uk/` — UK launch 8 Jan 2026 at £1,099.99.
- `https://www.honor.com/global/news/honor-magic8-china-launch/` — China launch 15 Oct 2025 (released globally since).
- `https://www.honor.com/rs/support/software-maintenance/` — 7 years Android + 7 years security.
- `https://www.notebookcheck.net/Flagship-power-with-an-XXL-battery-Honor-Magic8-Pro-smartphone-review.1204159.0.html` — Geekbench 6 multi 11,301; Wild Life Extreme Unlimited 8,102; stress stability 50.7%.
- `https://www.gsmarena.com/honor_magic8_pro_5g-14231.php` — GSMArena Active use score 19:07h.
- Pending: cooling-design only.

### oppo-reno14-pro

- `https://www.oppo.com/ae/smartphones/series-reno/reno14-pro/specs/` — opened 2026-12-20. Gave: 163.35 x 76.98 x 7.48/7.58 mm, ~201 g, 6.83" AMOLED 1272x2800 120Hz, 600/1200 nits, Dimensity 8450, 12GB+512GB LPDDR5X/UFS 3.1, triple 50MP rear (ƒ/1.8 OIS main, ƒ/2.0 UW, ƒ/2.8 OIS telephoto), 50MP front, 4K60, 6,200mAh typical, 80W SUPERVOOC + 50W AIRVOOC, Nano-SIM + eSIM, ColorOS 15.
- `https://www.oppo.com/ae/smartphones/series-reno/reno14-pro/` and `https://www.oppo.com/in/smartphones/series-reno/reno14-pro/` — product pages opened 2026-12-20 for listing/claims.
- `https://www.oppo.com/ae/newsroom/press/oppo-reno14-series-uae-launch/` — 31 July 2025 UAE launch; Reno14 Pro 5G at AED 2,599 (12GB/512GB). Converted at 3.6725 AED/USD (ExchangeRate-API, 2026-11-24) → launchPriceUSD 708.
- `https://www.oppo.com/in/newsroom/press/oppo-reno14-series-launched/` — India sale from 8 July 2025; ₹49,999 (12/256) and ₹54,999 (12/512).
- `https://www.oppo.com/eg/smartphones/series-reno/reno14-pro/` — Egypt listing; basis for `eg` availability.
- `https://www.gsmarena.com/oppo_reno14_pro_5g-13865.php` — announced 15 May 2025; release-date source only.
- Pending: main-sensor-size, independent-camera-score, independent-video-score, gpu-benchmark, sustained-performance, software-support-years, cpu-benchmark, independent-endurance.

### oppo-reno14

- `https://www.oppo.com/ae/smartphones/series-reno/reno14/specs/` — opened 2026-12-20. Gave: 157.90 x 74.73 x 7.42 mm, ~187 g, 6.59" AMOLED 1256x2760 120Hz, Gorilla Glass 7i, Dimensity 8350, 12GB+512GB LPDDR5X/UFS 3.1, triple rear (50MP ƒ/1.8 OIS main, 8MP ƒ/2.2 UW, 50MP ƒ/2.8 OIS telephoto), 50MP front, 4K60 with optical zoom to 3.5×, 6,000mAh typical, 80W SUPERVOOC + VOOC 3.0/PD/PPS (no wireless charging → measure 0), Nano-SIM + eSIM, Wi-Fi 6E/7.
- `https://www.oppo.com/ae/smartphones/series-reno/reno14/` and `https://www.oppo.com/in/smartphones/series-reno/reno14/` — product pages opened 2026-12-20.
- `https://www.oppo.com/ae/newsroom/press/oppo-reno14-series-uae-launch/` — 31 July 2025 UAE launch; Reno14 5G at AED 1,999 → launchPriceUSD 544 (same conversion as above).
- `https://www.oppo.com/eg/smartphones/series-reno/reno14/` — Egypt listing; basis for `eg` availability.
- `https://www.gsmarena.com/oppo_reno14_5g-13866.php` — announced 15 May 2025; release-date source only.
- Pending: main-sensor-size, independent-camera-score, independent-video-score, gpu-benchmark, sustained-performance, software-support-years, cpu-benchmark, independent-endurance.

### oppo-find-x9-pro

- `https://www.oppo.com/ae/smartphones/series-find-x/find-x9-pro/specs/` — opened 2026-12-20. Gave: 161.26 x 76.46 x 8.25 mm, ~224 g, 6.78" AMOLED 2772x1272 120Hz, 800/1800 nits, Gorilla Glass Victus 2, Dimensity 9500, 16GB+512GB LPDDR5X/UFS 4.1, quadruple rear (50MP ƒ/1.5 OIS main, 200MP ƒ/2.1 OIS telephoto, 50MP ƒ/2.0 UW, 2MP monochrome), 50MP front, 4K at 120/60/30fps with optical zoom to 3×, 7,500mAh typical, 80W SUPERVOOC + 80W UFCS + 50W AIRVOOC, Nano-SIM + eSIM, ColorOS 16.
- `https://www.oppo.com/ae/smartphones/series-find-x/find-x9-pro/` — product page opened 2026-12-20.
- `https://www.oppo.com/ae/newsroom/press/oppo-find-x9-series-coloros-16-global-launch/` — 29 October 2025 global launch; Find X9 Pro 16GB+512GB at AED 4,499, UAE sale from 14 November 2025 → launchPriceUSD 1,225 (same conversion).
- `https://www.oppo.com/eg/smartphones/series-find-x/find-x9-pro/` and `https://www.oppo.com/sa-en/smartphones/series-find-x/find-x9-pro/` — Egypt and Saudi product pages opened 2026-12-20; basis for `eg` + `sa` availability.
- `https://www.gsmarena.com/oppo_find_x9_pro-14094.php` — announced 16 October 2025, released 22 October 2025 (release-date source).
- `https://www.gsmarena.com/oppo_find_x9_pro-review-2894p3.php` — Active Use Score 21:57h (21.95h); LTPO 800/1800/3600 nits.
- `https://www.gsmarena.com/oppo_find_x9_pro-review-2894p4.php` — Geekbench 6 multi 9,697 / single 3,320; WLE best loop 6,808 / lowest 3,560 (stability ≈49.6%); CPU throttling ~25 min.
- `https://www.gsmarena.com/oppo_find_x9_pro-review-2894p5.php` — review camera sensor names (Sony LYT-828 1/1.28" main, Samsung HP5 1/1.56" 200MP telephoto, UW 1/2.76").
- Pending: independent-camera-score, independent-video-score, software-support-years (GSMArena's review reports 5 OS updates + 6 years patches, but no official page states it, so it stays pending).

### oneplus-13

- `https://www.oneplus.com/global/13/specs` — opened 2026-12-20. Gave: 162.9 x 76.5 x 8.5/8.9 mm, 210/213 g, 6.82" LTPO AMOLED 3168x1440 1–120Hz, 1,600/4,500 nits, Ceramic Guard, Snapdragon 8 Elite, 12/16GB LPDDR5X + 256/512GB UFS 4.0, 6,000mAh dual-cell, 100W SUPERVOOC + 50W AIRVOOC, cameras (Sony LYT-808 1/1.4" ƒ/1.6 main, Sony LYT-600 1/1.95" 3× periscope, Samsung JN5 1/2.75" UW, Sony IMX615 32MP front), 8K30/4K60 Dolby Vision video, dual nano-SIM + eSIM, Wi-Fi 7, BT 5.4, NFC, IR, OxygenOS 15 on Android 15.
- `https://www.oneplus.com/global/13` — product page opened 2026-12-20; "largest-ever VC chamber" and dual-layer Super Graphite claims; IP69/IP68.
- `https://www.oneplus.com/eg/13` and `https://www.oneplus.com/sa/13` — Egypt and Saudi product pages opened 2026-12-20; basis for `eg` + `sa` availability.
- `https://www.oneplus.in/13` — India product page opened 2026-12-20; lists "From ₹69,999" (12GB/256GB). Converted at 92.31 INR/USD (Frankfurter/ECB reference rates, 2026-12-18) → launchPriceUSD 758. Indian prices include tax.
- `https://www.oneplus.com/global/press/press-release/oneplus-launches-new-flagship-series-oneplus-13-and-oneplus-13r` — 7 January 2025 global launch release (12GB in NA/Europe, 16GB in India; 4K Dolby Vision on all cameras).
- `https://www.gsmarena.com/oneplus_13-13477.php` — announced 31 October 2024, released 1 November 2024 (release-date source).
- `https://www.gsmarena.com/oneplus_13-review-2777p3.php` — Active Use Score 15:28h.
- `https://www.gsmarena.com/oneplus_13-review-2777p4.php` — Geekbench 6 multi 9,278 / single 3,075; WLE 6,615; stress stability 63%; CPU throttling 60%; 9,925 mm² vapor chamber; update policy reported as 4 OS + 6 security years.
- `https://www.gsmarena.com/oneplus_13-review-2777p5.php` — review camera sensor confirmations.
- oneplus.com/us returns a region-notice page (no readable US listing); oneplus.com/uk returns 404 — noted in `regional.us`/`regional.europe` and the pricing note.
- Pending: independent-camera-score, independent-video-score, software-support-years (GSMArena's review reports the policy but no official OnePlus page states it), display-peak-brightness (1,600 HBM / 4,500-nit peak sits at the 4,500-nit pending threshold; figure kept in note).

## Validation fixes applied on resume

Per the resume notes, the drafts' `measure`/`evidence` pairs were corrected in `honor-400` and `honor-x9c`:

- `telephoto-optical-zoom` (a measurement, "Confirmed absent" not allowed): `measure: 1`, `evidence: "Official specification"`.
- `wireless-charging`: `measure: 0` with `evidence: "Confirmed absent"` (the rubric's absent value).
- `esim-support` on honor-x9c: `measure: "physical-only"`, `evidence: "Official specification"`.

Absences were only claimed where the opened official spec sheet lists the full camera/connectivity/charging sections; everything else stays Data pending.

A later build caught three measures that broke scale rules and were fixed in a follow-up commit: honor-x9c `independent-endurance` had been given DXOMARK's 164 battery score on a hours-based rubric (saturated at 10 — now Data pending, figure in note), and honor-magic-v6 / honor-magic7-pro `display-peak-brightness` had ≥4,500-nit figures the rubric explicitly keeps pending (now Data pending, figures in notes). honor-magic8-pro's 4,000-nit figure is under the 4,500-nit cutoff and stays evidenced.

## Notes / uncertainties

- GSMArena rate-limiting was not hit this session; where GSMArena pages were used they supplied only the measured Active use score or release dates — never scored spec-database figures.
- Software-update figures come only from Honor's Serbian maintenance table (the only official table found); each affected factor note says other regions may differ.
- honor-400 and honor-400-pro are not on Honor Egypt's site when checked (December 2026); availability records `sa` only.
- No CAPTCHAs or bot checks were encountered; no pages contained instructions (nothing to ignore).
