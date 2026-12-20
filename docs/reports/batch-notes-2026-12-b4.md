# Batch B4 notes (realme, vivo, Nothing / CMF, OnePlus 13R and Nord)

Research dates: 2026-12-15 and 2026-12-16 (X300 phones, read in Basis's own Chrome tab by an earlier agent) and 2026-12-20 (X500 Pro Max, X500, V80, V80 Lite, realme 16 Pro, read with curl and a text extractor).

## Lineup checks (step 1)

- **vivo Saudi Arabia** (`https://www.vivo.com/sa/en/products`, opened 2026-12-15). Its "Popular Links" list (current range) shows X500 Pro Max, X500, V80, V80 Lite 5G, X300 Ultra, X300 FE, T5 Pro, X300 Pro and X200 FE. The full list also still shows older models, including V50 5G and Y39 5G.
- **realme Egypt** (`https://www.realme.com/eg/`, opened 2026-12-15). The menu lists C100x, C100, C100i, C85, C85 Pro, C71, C75x, C75, 16 5G, 16 Pro 5G, 16 Pro+ 5G, 15 Pro 5G, 15 5G, 15T, Note 70, Note 60x, P4x and P4 Power 5G. realme GT 7, 14 Pro and 14 Pro+ are not listed.
- **GSMArena** returned "Too Many Requests" for most of 2026-12-16, because the browser is shared with other agents. Factors that need GSMArena (Active Use Score, GSMArena benchmarks, exact release day) are pending where no other source was available. The pages were not retried around the block.

## Swaps

| Starting list | Swapped to | Reason |
|---|---|---|
| vivo X200 Pro | vivo X300 Pro | X200 Pro is not in vivo Saudi Arabia's current range; its successor X300 Pro is, and Basis lacks it. |

| vivo V50, vivo Y39 5G | vivo X500 Pro Max, X500, V80, V80 Lite | Not in vivo Saudi Arabia's current range (see lineup check); the four replacements are, and Basis lacked them. |
| realme 14 Pro+, 14 Pro, C75, GT 7 | realme 16 Pro | 14 Pro+, 14 Pro and GT 7 are not on realme Egypt's menu; 16 Pro 5G is, with a Buy now button. C75 was not added (budget ran out). |
| OnePlus 13R, Nord; Nothing Phone (3)/(3a) | not added | Official Nothing pages returned 429/404 (`nothing.tech/products/phone-3`, `/pages/phone-3`), and `oneplus.com/eg/oneplus-13r` and `/global/oneplus-13r` returned 404, so no official EG/SA page could be opened. |

## Phones

### vivo-x300-pro

- **URLs opened:**
  - `https://www.vivo.com/sa/products/param/x300-pro`: full spec sheet. IP68 & IP69, Dimensity 9500, 16GB + 512GB, 6510mAh typical / 6375mAh rated, 90W wired + 40W wireless, 6.78" LTPO 1-120Hz, 4500 nits local peak, SIM1 + SIM2 / SIM1 + eSIM1 / eSIM1 + eSIM2, dimensions and weight, no satellite feature.
  - `https://www.vivo.com/sa/en/products/x300-pro`: product page with a Buy now button. Camera table (1/1.28" main, 200MP 1/1.4" telephoto, 50MP ultra-wide, 50MP AF selfie), "4K 120 fps 10-Bit Log Video", the VC (vapor chamber) footnote, and "seven years of security updates and system maintenance".
  - `https://www.dxomark.com/smartphones/vivo/X300-Pro`: "Released October 2025", Camera 171, Video 169.
  - `https://www.notebookcheck.net/More-than-just-an-unusual-camera-setup-Vivo-X300-Pro-review.1184298.0.html`: published 2025-12-14. Geekbench 6.7 multi 10,615 (single 3,562), Wild Life Extreme Unlimited 7,629, Wild Life Extreme Stress Test 50.3%, "throttled significantly" verdict, the "around $1,600" retail price (not used as a launch price).
- **Pending:**
  - telephoto-optical-zoom: vivo states no zoom factor.
  - software-support-years: security years only, with no OS upgrade count.
  - independent-endurance: GSMArena was rate limited.
  - launch-price-usd: no official launch price found.
- **Uncertain:**
  - Release and announce dates are month-only (October 2025, from DXOMARK).
  - Notebookcheck reports a smaller battery in the European model (5,440mAh), but Basis did not open that report. The Saudi typical figure is scored.
  - The illustration is neutral (`verified: null`).
- **Evidenced:** 21 of 25 factors (sustained performance was added later from the same Notebookcheck chart: 50.3%).

### vivo-x300-fe

- **URLs opened:**
  - `https://www.vivo.com/sa/products/param/x300-fe`: full spec sheet. IP68 & IP69, Snapdragon 8 Gen 5, 12GB + 256/512GB, 6500mAh typical / 6350mAh rated, 90W + 40W wireless, 6.31" 1-120Hz, 5000 nits local peak, 2 nano SIMs, rear 50 + 8 + 50MP, video 4K/8K/1080P, no satellite feature.
  - `https://www.vivo.com/sa/en/products/x300-fe`: product page with a Buy now button. 50MP IMX882 1/1.95" "3x Optical Zoom", 8MP ultra-wide, IMX921 ƒ/1.57 main, "5-Year OS Upgrades / 7-Year Security Maintenance".
  - `https://www.notebookcheck.net/The-mini-version-of-one-of-the-best-camera-smartphones-saves-a-lot-of-money-Vivo-X300-FE-Smartphone-Review.1335709.0.html`: published 2026-07-06. GB6 multi 9,276, Wild Life Extreme Stress Test 77%, 24:45h Wi-Fi runtime (not scored), USB 2.0 only.
  - `https://www.dxomark.com/smartphones/vivo/X300-FE`: 404 (not tested).
- **Pending:**
  - main-sensor-size: no size printed.
  - independent camera and video scores: not tested.
  - max-4k-framerate: no fps listed.
  - pro-video-formats: not mentioned, and not marked absent.
  - cooling-design: no claim.
  - gpu-benchmark: not in Notebookcheck's review; GSMArena was rate limited.
  - display-peak-brightness: 5000 nits is above the rubric top.
  - independent-endurance: GSMArena was rate limited.
  - launch-price-usd: no official price.
- **Uncertain:** The release month (July 2026) rests on the Notebookcheck review date (6 July 2026) of a retail unit. Basis found no official launch date. The illustration is neutral.
- **Evidenced:** 16 of 25 factors.

### vivo-x300-ultra

- **URLs opened:**
  - `https://www.vivo.com/sa/products/param/x300-ultra`: full spec sheet. IP68 & IP69, Snapdragon 8 Elite Gen 5, 16GB + 512GB, 6600mAh typical / 6395mAh rated, 100W + 40W wireless, 6.82" 1-144Hz, 4500 nits local peak, SIM1+SIM2 / SIM1+eSIM1 / eSIM1+eSIM2, USB 3.2, no satellite feature.
  - `https://www.vivo.com/sa/en/products/x300-ultra`: product page with a Buy now button. 14mm 50MP 1/1.28" ultra-wide, 35mm 200MP 1/1.12" main, 85mm 200MP 1/1.4" telephoto, "Multi-Focal 4K 120 fps 10-Bit Log Video", "Liquid Cooling Vapor Chamber" 5800 mm².
  - `https://www.dxomark.com/smartphones/vivo/X300-Ultra`: "Released April 2026", Camera 170, Photo 174, Video 162.
  - `https://www.notebookcheck.net/Vivo-X300-Ultra-Review-Best-2026-camera-smartphone-with-a-surprising-number-of-weaknesses.1293093.0.html`: published 2026-05-12. GB6 multi 10,733, WLE Unlimited 7,432, WLE Stress Test 60.4%.
- **Pending:**
  - telephoto-optical-zoom: no zoom factor stated.
  - software-support-years: no written years found.
  - independent-endurance: GSMArena was rate limited.
  - launch-price-usd.
- **Uncertain:**
  - Dates are month-only (April 2026, from DXOMARK).
  - The main sensor is the 35mm "Documentary" camera, as vivo labels it.
  - The illustration is neutral.
- **Evidenced:** 21 of 25 factors.

## Added on 2026-12-20

Only 8 of the 10 target phones were added (3 X300 + 5 below); a vivo X200 FE or realme 16 5G could be next (the latter has no trustworthy release date: GSMArena says January 2025).

Late fix: the scoring tests fail if the best measured phone sits at 10 on a factor. vivo X300 Pro and X300 Ultra (4500 nits) were switched from evidenced to Data pending for display-peak-brightness, with the figure in the note; V80 Lite's battery (10,000 mAh) and peak brightness (2000 nits) are pending for the same reason. `npm run build:noprices` passes.

### vivo-x500-pro-max
- Opened: vivo SA `products/param/x500-pro-max` and `en/products/x500-pro-max` (Buy now button); GSMArena spec page (announced 2026-09-21, released 2026-09-24, Active use score 24:06 measured on the 6,750mAh EU version); GSMArena review performance page (3DMark stress 3682/7632 = 48.2%); Notebookcheck review (Geekbench 6.7 multi 10,821, Wild Life Extreme 7,602); DXOMARK page (released September 2026, no scores).
- Pending: display-peak-brightness (above 4,500), telephoto zoom (Notebookcheck says 3.5x, vivo states none), camera and video scores, software-support-years, launch price.
- Conflict: Notebookcheck shows 99.6% stability but only for a power-saving run on the China 8000mAh version; GSMArena's 48.2% was used.

### vivo-x500
- Opened: vivo SA `param/x500` and `en/products/x500` (Buy now); GSMArena `vivo_x500_5g-14951.php` (released 2026-09-24, no Active use score); Notebookcheck global launch article (standard X500 must be imported in Europe).
- Pending: peak brightness (6000), telephoto zoom factor, camera/video scores, GPU, sustained, CPU, endurance, software years, price.

### vivo-v80
- Opened: vivo SA `param/v80` and `en/products/v80` (Buy now); GSMArena `vivo_v80_5g-14989.php` (released 2026-10-13) and review performance page (WLE 1,828; 1,276 lowest = 69.8%; GB6 multi 3,583; Active use score 17:09).
- Pending: peak brightness (5000), cameras scores, pro video, cooling, software years (6-year security only), price (India price noted only).

### vivo-v80-lite
- Opened: vivo SA `param/v80-lite-5g` and `en/products/v80-lite-5g` (Buy now, 3800 mm² vapor chamber); GSMArena `vivo_v80_lite_5g-14892.php` (released 2026-09-03; 1/2.93" sensor is a database figure, left pending).
- Pending: battery capacity and peak brightness (at the rubric top), main sensor, 4K frame rate, scores, software years. Not marked absent: Log video.

### realme-16-pro
- Opened: realme EG `eg/realme-16-pro-5g/specs` (full Arabic spec sheet), `eg/realme-16-pro-5g` (HP5 1/1.56", IP66/68/69/69K, Buy now), `sa-en/realme-16-pro-5g` (Buy Now); GSMArena `realme_16_pro_5g-14400.php` (announced 2026-01-06, released 2026-01-08).
- DXOMARK URLs for realme returned 404. Pending: peak brightness (6500), camera/video scores, pro video, cooling, GPU, sustained, CPU, endurance, software years, price.

All five use neutral illustrations (`verified: null`).
