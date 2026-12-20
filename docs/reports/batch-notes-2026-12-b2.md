# Batch B2 notes (Apple iPhone 16, Xiaomi / Redmi / POCO, Google) — researched 2026-12-16

## Lineup check and swaps

- Xiaomi Egypt phone list (https://www.mi.com/eg/product-list/phone/) and Xiaomi Saudi Arabia phone list (https://www.mi.com/sa-ar/product-list/phone/) opened 2026-12-16.
  - Egypt lists: Xiaomi 17 Ultra, 17T Pro, 17T, 15T, 14T Pro; Redmi Note 17 Pro Max 5G, Note 17 Pro 5G, Note 17, Redmi 17 5G, Redmi 17; POCO X8 Pro, C95 Pro, C85, C75, C71; Redmi A7 / A7 Pro, Note 15 series, Redmi 15, 15C, A5, A3x, Note 14 Pro+ 5G.
  - Saudi Arabia lists: Xiaomi 18 Pro Max, 17 Ultra, 17T Pro, 17T, 15T; Redmi Note 17 Pro Max 5G, Note 17 Pro 5G, Note 17 5G, Redmi 17 5G, Redmi 17; POCO X8 Pro, X8, M8 5G, C95 Pro, C81 Pro.
- Swaps from the starting list (which came from a 2025-only tool):
  - Xiaomi 15, Xiaomi 15 Ultra: not on either country list; Basis already has the current Xiaomi 17 Ultra / 18 Pro line. Swapped for **Xiaomi 15T** (still sold in EG and SA) and **Redmi Note 17 Pro 5G**.
  - Redmi Note 14 Pro+ 5G: still listed in Egypt but its successors (Note 15 Pro+, Note 17 Pro Max) are already in Basis. Swapped for **Redmi Note 17 5G** (Saudi Arabia).
  - Redmi 15 5G, Redmi 15C: replaced by the current **Redmi 17 5G** (EG and SA).
  - POCO F7 Pro, POCO X7 Pro (and reserve POCO F7): not on either country list; the current POCO X8 Pro, X8 and M8 5G are. Swapped for **POCO X8 Pro**, **POCO X8** and **POCO M8 5G**.
  - Google Pixel 9a: its successor Pixel 10a is already in Basis. Swapped for **Pixel 10 Pro Fold** (if still sold; see its entry).
- Availability: Xiaomi Saudi Arabia product pages have a Buy Now button, so `sa: official` was added. Xiaomi Egypt product pages exist but have no online buy button (only service-centre links), so Egypt is left unknown, as Basis did for Honor 600 Pro Egypt.
- GSMArena returned "Too Many Requests" for most of the session (shared browser with other agents). Its tollbit redirect for automated fetches was not used. Where a GSMArena review page could not be opened, Notebookcheck was used or the factor is Data pending.

## Phones

### xiaomi-15t (Xiaomi 15T) — REMOVED before merge
- Fully researched and validated (entry kept for the record), then removed on 2026-12-20 because its honest scores break a catalog invariant: on the "mid" price class it ranks #1 on the class scale (7.3) but only #2 on the whole-market scale (4.7 vs iPhone 17's 5.1), so the "best pick at its price" badge (iPhone 17) and the "rank 1 among phones at its price" line (Xiaomi 15T) would contradict each other — `npm run test:scoring` fails at the badge/class-rank agreement check.
- No data fix exists: the four pending factors (DXOMARK camera/video — no DXOMARK page exists for the 15T; cooling-design; software-support-years) have no available evidence; even hypothetical max camera+video scores only reach ~4.9 market overall, still below iPhone 17's 5.1. The £549 UK launch price (→ $739) is verified and keeps it in "mid"; no official launch price ≥$800 exists. iPhone 17 is an existing file that may not be edited, and the check may not be weakened.
- Verified: with xiaomi-15t removed, all 59 remaining phones pass the badge/class-rank agreement check (0 mismatches).
- Sources fetched (all verified, figures as recorded before removal):
- https://www.mi.com/global/product/xiaomi-15t/specs/ — RAM/storage, dimensions/weight, chip, 6.83" 120Hz, 3200 nits peak, 5,500mAh, 67W (no wireless in the charging section), 46mm telephoto vs 23mm main (2×), 12MP ultra-wide, 4K 30/60, video log format, SIM/eSIM, IP68, package contents.
- https://www.mi.com/global/product/xiaomi-15t/ — 1/1.55" main sensor, 3D IceLoop cooling (type not stated).
- https://www.mi.com/sa-en/product/xiaomi-15t/ — Buy Now (Saudi availability).
- https://www.gsmarena.com/xiaomi_15t_5g-14177.php — released 2025-09-24, Active use score 14:56h.
- https://www.notebookcheck.net/Xiaomi-15T-review-Price-drop-makes-this-Android-smartphone-the-best-deal.1167533.0.html — Geekbench 6.7 multi 6,178; Wild Life Extreme Unlimited 3,943; Wild Life Extreme Stress Test 77.3%.
- https://www.mi.com/uk/support/terms/xiaomi-15t-series-first-sale/ — UK original price £549 (12/256), promotion from 24 September 2025. ECB rates 2025-09-24 (USD 1.1756, GBP 0.8731 per EUR) give 0.74268 GBP/USD → $739.
- Pending: DXOMARK camera and video (no DXOMARK page at /smartphones/Xiaomi/15T or /Xiaomi-15T), cooling design (IceLoop type unstated), software support (no period on the pages read).
- Uncertain: the Notebookcheck review's publication month is recorded as 2025-10 from context (review of a September 2025 launch); GSMArena's review benchmark pages could not be opened (HTTP 429).

### poco-x8-pro (POCO X8 Pro)
- https://www.mi.com/global/product/poco-x8-pro/specs/ — memory, dimensions/weight, chip, 6.59" 1.5K 120Hz, 3500 nits peak, 50MP 1/1.95" IMX882 main with OIS, 8MP ultra-wide, 4K 30/60 (no log listed), 6,500mAh, 100W, 27W wired reverse (no wireless in the charging section), dual nano SIM (no eSIM), IP68, package with adapter.
- https://www.mi.com/global/product/poco-x8-pro/ — "3D dual-layer IceLoop cooling system" (type not stated).
- https://www.mi.com/sa-en/product/poco-x8-pro/ — Buy Now (Saudi availability).
- https://www.gsmarena.com/xiaomi_poco_x8_pro_5g-14506.php — released 2026-03-17, Active use score 16:52h.
- https://www.notebookcheck.net/Amazing-price-performance-for-an-inexpensive-smartphone-Xiaomi-Poco-X8-Pro-review.1277617.0.html — Geekbench 6.7 multi 6,478; Wild Life Extreme Unlimited 4,304; WLE Stress Test 74.4% (review dated April 2026).
- Pending: launch price (no official launch-price page found; news prices of $299/$329 not used; Xiaomi UK has no first-sale terms page for it), DXOMARK camera/video, cooling design, software support.

### poco-m8-5g (POCO M8 5G)
- Resumed draft re-checked on 2026-12-20: every source URL below was fetched again and the figures confirmed.
- https://www.mi.com/global/product/poco-m8-5g/specs/ — Snapdragon 6 Gen 3 4nm, 6.77" AMOLED 2392x1080 up to 120Hz, 3200 nits peak (800 typ), 164x75.42x7.35mm / 178g, 50MP 1/2.88" Light Fusion 400 + 2MP depth, 20MP front, 4K30/1080p30 video, 5520mAh, 45W turbo + 18W wired reverse, nano SIM 1 + hybrid (no eSIM listed), HyperOS 2, IP66, LPDDR4X + UFS 2.2, microSD up to 1TB, 5G band list, package includes adapter. No wireless charging or satellite feature in the full spec sheet.
- https://www.mi.com/sa-en/product/poco-m8-5g/ — Buy Now (Saudi availability).
- https://www.notebookcheck.net/Battery-and-display-are-better-but-the-Samsung-Galaxy-A36-remains-our-favorite-Xiaomi-Poco-M8-5G-review.1230385.0.html — Geekbench 6.7 multi-core 2,960; Wild Life Extreme Unlimited 852 (onscreen 863); Stress Test 99.2%; "Released 01/08/2026"; update policy 4 OS upgrades / 6 years security (EOL 01/2032) noted but not scored as manufacturer commitment.
- https://www.mi.com/uk/support/terms/poco-m8-series-first-sale/ — POCO M8 8+256 original price £229, promotion from 9:00 8 January 2026 GMT; converted at 0.74407 GBP/USD (ECB 2026-01-08) → $308.
- Pending: DXOMARK camera and video (none found), independent endurance (GSMArena page still unreachable when checked 2026-12-16; reported Active use 13:54h kept only in the note), cooling design (no claim on Xiaomi's page), software support years (no manufacturer period published).

### poco-x8 (POCO X8)
- https://www.mi.com/global/product/poco-x8/specs/ — Snapdragon 6s Gen 4 4nm, 6.83" 1.5K AMOLED 2772x1280 120Hz, 3500 nits peak UHBM / 1060 typ, 163.45x78.27x8.6mm / 223g, 50MP ƒ/1.8 OIS main + 2MP depth (no sensor size, no ultra-wide), 16MP front, video 1080p30/720p30 only (no 4K), 8340mAh silicon-carbon, 67W + 22.5W reverse, 67W in-box charger, dual nano SIM no eSIM, HyperOS 3, IP66/68/69/69K, LPDDR4X + UFS2.2/UFS3.1, no microSD listed, band list, no wireless charging or satellite feature.
- https://www.mi.com/global/product/poco-x8/ — overview; no cooling claim, no sensor size.
- https://www.mi.com/sa-en/product/poco-x8/ — Buy Now (Saudi availability).
- https://www.gsmarena.com/xiaomi_poco_x8_5g-14911.php — announced 2026-09-01, released 2026-09-11; lists a second 9,000mAh version and no Active use score on the page Basis opened (checked 2026-12-20).
- https://www.notebookcheck.net/Xiaomi-Poco-X8-smartphone-review-Probably-the-best-phone-deal-of-2026-for-battery-life-and-display.1426213.0.html — Geekbench 6.7 multi-core 2,748; Wild Life Extreme Unlimited 759 (onscreen 765); Wild Life Extreme Stress Test 99.6%; Wi-Fi battery test 29h 29min; confirms no ultra-wide, no eSIM, no microSD; updates until 2032 per Xiaomi Security Center (not scored, no manufacturer page opened).
- https://www.mi.com/uk/product/poco-x8/ and https://www.mi.com/uk/product/poco-x8/faq/ and https://www.mi.com/in/product/poco-x8*/ — UK product page has Buy Now but no readable price; FAQ pages and India product pages returned 404.
- Pending: launch price (no official launch-price page opened; news prices not used), main-sensor-size (not stated anywhere Basis read), DXOMARK camera/video, cooling design, software support years, independent endurance (no GSMArena Active use score on the page).

### redmi-note-17-pro-5g (Redmi Note 17 Pro 5G)
- https://www.mi.com/global/product/redmi-note-17-pro-5g/specs/ — Snapdragon 6s Gen 4, 6.83" 1.5K 120Hz, 8,340mAh Si/C 67W + 22.5W reverse, 50MP OIS + 8MP UW, 16MP front, IP66/68/69/69K, dual nano or nano+eSIM.
- https://www.mi.com/global/product/redmi-note-17-pro-5g/ — product overview.
- https://www.mi.com/sa-en/product/redmi-note-17-pro-5g/ — Buy Now (Saudi availability).
- https://www.mi.com/in/product/redmi-note-17-pro-5g/faq/ — India FAQ: 9,000mAh battery on the India version.
- https://www.gsmarena.com/xiaomi_redmi_note_17_pro_5g-14860.php — released 2026-08-28; Active use score 17:32h.
- https://www.notebookcheck.net/Brilliant-battery-life-incredible-camera-Redmi-Note-17-Pro-5G-smartphone-review.1415600.0.html — Geekbench 6.7 single 1,012 / multi 2,898; WLE Unlimited 741; WLE Stress 92%; Wi-Fi battery 29h 9min.
- Launch price: RM1,599 (Malaysia RRP, 4.0455 MYR/USD, 2026-09-02) via the Xiaomi Malaysia launch-terms page → about $395.
- Pending: DXOMARK camera/video (none found), software support years.

### redmi-note-17-5g (Redmi Note 17 5G)
- https://www.mi.com/global/product/redmi-note-17-5g/specs/ — Snapdragon 4 Gen 4, 6.99" FHD+ AMOLED 120Hz, 7,700mAh 45W + 45W in-box (global; India 8,000mAh), single 50MP main (Samsung JN1 per Notebookcheck, no ultra-wide), 16MP front, IP65, SIM1 + hybrid slot (no eSIM).
- https://www.mi.com/global/product/redmi-note-17-5g/ — product overview.
- https://www.mi.com/sa-en/product/redmi-note-17-5g/ — Buy Now (Saudi availability).
- https://www.mi.com/in/product/redmi-note-17-5g/faq/ — India FAQ: 8,000mAh silicon-carbon battery.
- https://www.gsmarena.com/xiaomi_redmi_note_17_5g-14846.php — release date; Active use score 19:40h.
- https://www.notebookcheck.net/A-backwards-step-but-record-breaking-staying-power-Xiaomi-Redmi-Note-17-5G-review.1437533.0.html — Geekbench 6.7 multi 2,117; WLE Unlimited 187; WLE Stress 99.3%; Wi-Fi battery 21h 08min; 4 years Android OS + 6 years security updates per Xiaomi India FAQ.
- https://www.mi.com/my/support/terms/redmi-note-17-series-open-sale/ — Malaysia launch terms: RM1,299 for 8GB/256GB → about $321.
- Pending: DXOMARK camera/video (none found); main-sensor-size scored from Notebookcheck's named Samsung JN1 1/2.76-inch (Independent report allowed for this factor).

### redmi-17-5g (Redmi 17 5G)
- https://www.mi.com/global/product/redmi-17-5g/specs/ — Snapdragon 4 Gen 5, 6.9" IPS LCD 1600x720 120Hz, 7,500mAh Si/C 45W + 22.5W reverse (global; India 7,900mAh), single 50MP main, 8MP front, IP64, 3-in-2 hybrid SIM + microSD (no eSIM).
- https://www.mi.com/global/product/redmi-17-5g/ — product overview.
- https://www.mi.com/sa-en/product/redmi-17-5g/ — Buy Now (Saudi availability).
- https://www.mi.com/in/product/redmi-17-5g/faq/ — India FAQ: 7,900mAh battery, microSD to 2TB.
- https://www.gsmarena.com/xiaomi_redmi_17_5g-14869.php — announced and released 2026-08-10; no Active use score on the page Basis opened.
- https://www.notebookcheck.net/Xiaomi-Redmi-17-5G-smartphone-review-The-affordable-mobile-phone-with-a-monster-battery.1436146.0.html — Geekbench 6.7 multi 1,538; WLE Unlimited 351; WLE Stress 89.3%; Wi-Fi battery 25h 44min; stereo speakers, RGB LED, 3.5mm jack, Wi-Fi 5 only.
- Pending: launch price (no official launch-price page found; Xiaomi India pages show no readable price; no Malaysia first-sale terms page for Redmi 17 — all tried /my terms URLs 404), DXOMARK camera/video, cooling design, software support years, independent endurance.
- Note: battery figure conflict handled — global 7,500mAh scored (Xiaomi global spec page), India 7,900mAh recorded as a variant (Xiaomi India FAQ); Notebookcheck spec block's 7,500mAh agrees with global.

### poco-m8-pro-5g (POCO M8 Pro 5G)
- https://www.mi.com/global/product/poco-m8-pro-5g/specs/ — Snapdragon 7s Gen 4, 6.83" 1.5K AMOLED 120Hz 3,200 nits peak, 163.34x78.31x8.31mm / 205.9g, 50MP Light Fusion 800 1/1.55" OIS + 8MP UW, 32MP front, 4K30 video, 6,500mAh 100W + 22.5W reverse, dual nano SIM (no eSIM), IP66/68/69/69K, HyperOS 2.
- https://www.mi.com/global/product/poco-m8-pro-5g/ — IceLoop liquid cooling 5,200mm² + 5,954mm² mid-frame graphite (scored as graphite cooling).
- https://www.mi.com/global/support/faq/details/KA-649316/ — POCO FAQ: released 8 January 2026, no eSIM, main CMOS OmniVision OV50E, first batch HyperOS 2.2 (Android 15).
- https://www.mi.com/sa-en/product/poco-m8-pro-5g/ — Buy Now (Saudi availability).
- https://www.gsmarena.com/xiaomi_poco_m8_pro_5g-14390.php — announced and released 2026-01-08; Active use score 16:11h.
- https://www.notebookcheck.net/This-mid-range-smartphone-often-makes-Samsung-Co-look-old-Xiaomi-Poco-M8-Pro-5G-review.1227137.0.html — Geekbench 6.7 single 1,227 / multi 3,183; WLE Unlimited 1,098; WLE Stress 99.6%; Wi-Fi battery 23h 30min.
- Pending: launch price (no official launch-price page; Notebookcheck's €400 retail price not used), DXOMARK camera/video, software support years.

### iphone-16 (Apple iPhone 16)
- https://www.apple.com/iphone-16/specs/ — full spec sheet: 6.1" Super Retina XDR OLED 2556x1179 460ppi, A18, 48MP Fusion main ƒ/1.6 sensor-shift OIS + 12MP "2x Telephoto" (sensor crop) + 12MP ultra-wide ƒ/2.2 + 12MP TrueDepth, 4K Dolby Vision 60fps, 22h video playback claim, 20W+ USB-C 50%-in-30min, MagSafe/Qi2 25W wireless, US dual eSIM / regional Nano-SIM + eSIM variants, Wi-Fi 7, satellite messaging, ships iOS 18.
- https://www.apple.com/iphone-16/ — product overview.
- https://www.apple.com/newsroom/2024/09/apple-introduces-iphone-16-and-iphone-16-plus/ — dated 9 September 2024; pre-orders 13 September, availability 20 September; launch price $799.
- https://www.apple.com/sa-en/shop/buy-iphone/iphone-16 — Apple Saudi store lists iPhone 16 (128GB) at SAR 3,799, five colours (sa: official availability, checked 2026-12-20).
- https://www.gsmarena.com/apple_iphone_16-13317.php — announced 9 September 2024, released 20 September 2024; Tests section: GeekBench v6 7,929, 3DMark WLE 4,295, 1,708 nits measured max, Active use score 15:42h (scored). Spec-database figures (3,561 mAh, 8GB RAM, 1/1.56" sensor) noted but not scored.
- https://www.notebookcheck.net/Apple-iPhone-16-smartphone-review-More-innovations-than-one-would-think.908118.0.html — published 28 October 2024, 512GB unit: Geekbench 6.7 single 3,377 / multi 8,362; WLE Unlimited 4,142; WLE Stress stability 93.3%; Wi-Fi battery 18h 16min; ~20W max wired charge (full 1h 36min); confirms 60 Hz OLED, USB-C 2.0, US dual eSIM vs EU nano-SIM + eSIM; surface temps to 45.3 °C under stress.
- https://www.dxomark.com/apple-iphone-16-camera-test/ — DXOMARK Camera 147 (Photo 149, Zoom 116, Video 154).
- Pending: battery capacity (Apple publishes none; GSMArena/Notebookcheck list 3,561 mAh — spec-database-only), main sensor size (GSMArena 1/1.56" — spec-database-only), RAM (GSMArena 8GB — spec-database-only), software update count (GSMArena lists iOS 27.3 — spec-database-only), cooling design (none described by Apple).
- Scored on the most restrictive major-market model (US): dual eSIM only per Apple's spec page.

## Still to do / candidates

- Google Pixel 10 Pro Fold (the Pixel 9a swap) was not reached; GSMArena rate limits and page-fetch effort left it for a later batch. Other released candidates on the mi.com global list not yet in Basis: poco-m8s-5g, poco-c81-pro, poco-c95-pro, redmi-17, redmi-a7(-pro), poco-x8-pro-max.

### poco-c95-pro (POCO C95 Pro) — added 2026-12-20
- https://www.mi.com/global/product/poco-c95-pro/specs/ — Helio G91-Ultra 12nm, 6.9" 1600x720 up to 120Hz (675 typ / 825 HBM nits, Gorilla Glass 7i), 170.12x78.42x8.8mm / 232g, 50MP ƒ/1.8 main + auxiliary lens, 8MP front, 1080p30/720p30 video, 7,500mAh 45W turbo (no adapter in box) + 22.5W reverse, 3-in-2 hybrid SIM + microSD (no eSIM), IP64, NFC/FM/3.5mm, HyperOS 3.
- https://www.mi.com/sa-en/product/poco-c95-pro/ — Buy Now (Saudi availability, checked 2026-12-20).
- https://www.gsmarena.com/xiaomi_poco_c95_pro-14933.php — announced and released September 2026; lists endurance rating 73:54h (a different test from the Active use score; noted, not scored) and ~€174.90 (spec-database price, not used).
- https://www.mi.com/uk/support/terms/poco-c95-pro-series-first-sale/ and /in/ and /my/ terms pages — all returned not-found pages; no official launch price.
- Pending: launch price, cpu/gpu benchmarks, sustained performance, main-sensor-size, DXOMARK camera/video, cooling design, software support years, independent endurance (no GSMArena Active use score).

### poco-m8s-5g (POCO M8s 5G) — added 2026-12-20
- https://www.mi.com/global/product/poco-m8s-5g/specs/ — Snapdragon 6s Gen 3 6nm, 6.9" FHD+ DotDisplay 2340x1080 up to 144Hz (700 typ / 850 HBM nits), 169.48x80.45x8.40mm / 217g, 50MP ƒ/1.8 main + auxiliary lens, 8MP front, 1080p30/720p30 video, 7,000mAh 33W + 18W reverse (adapter in package list), SIM1 + hybrid (SIM or microSD, no eSIM), IP64, NFC, IR blaster, HyperOS 2.
- https://www.mi.com/sa-en/product/poco-m8s-5g/ and /poco-m8s/ — both return Xiaomi's not-found page (checked 2026-12-20).
- https://www.mi.com/eg-en/product/poco-m8s-5g/ and /poco-c95-pro/ — redirect to Xiaomi's error page (checked 2026-12-20).
- https://www.gsmarena.com/xiaomi_poco_m8s_5g-14615.php — announced and released 2026-04-21; lists ~€160 (spec-database price, not used); no Active use score on the page.
- Pending: launch price, cpu/gpu benchmarks, sustained performance, main-sensor-size, DXOMARK camera/video, cooling design, software support years, independent endurance. No official EG/SA listing found, so no availability entry.
