import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "tecno-pova-slim-5g",
    "brand": "Tecno",
    "model": "Tecno Pova Slim 5G",
    "announced": "2025-09-04",
    "released": "2025-09-08",
    "releaseSourceId": "beebom",
    "displaySize": "6.78 inches",
    "weight": "≈156-158 g reported (Beebom 156 g, Notebookcheck 158 g)"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price. Beebom reports the India launch price at ₹19,999 (8GB + 128GB); Notebookcheck lists €250 as the import price (not officially sold in Europe).",
    "sourceId": "beebom"
  },
  "regional": {
    "us": {
      "sim": "Basis found no US listing from Tecno.",
      "bands": "Not confirmed by Basis sources.",
      "charging": "Basis found no US listing from Tecno.",
      "availability": "Basis found no official US listing."
    },
    "europe": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Not confirmed by Basis sources — check local listing.",
      "availability": "Basis found no European Tecno listing for this model."
    },
    "middleEast": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "5G+ listed on Tecno Saudi Arabia's spec page; exact bands not listed.",
      "charging": "45W wired charging (Tecno Super Charge).",
      "availability": "Listed on Tecno Saudi Arabia's official site. Tecno Egypt's site was not checked for this model."
    },
    "asia": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "5G+; exact bands not listed.",
      "charging": "45W wired charging.",
      "availability": "Launched in India on 4 September 2025 (sale from 8 September) at ₹19,999."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.78-inch 144Hz 1.5K 3D curved AMOLED, 1224 x 2720",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Display",
      "label": "Refresh rate",
      "value": "144Hz; 4500 nits peak and 1600 nits HBM per Tecno",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Design",
      "label": "Dimensions",
      "value": "164.23 x 75.91 x 5.95 mm",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Weight",
      "value": "156 g per Beebom (Tecno publishes no weight)",
      "sourceId": "beebom"
    },
    {
      "group": "Design",
      "label": "Weight",
      "value": "158 g per Notebookcheck",
      "sourceId": "notebookcheck-review"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP64 dust and splash resistance per Tecno; military-grade shock-resistance test passed",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Performance",
      "label": "Chip",
      "value": "MediaTek Dimensity 6400 5G+",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Performance",
      "label": "Memory and storage",
      "value": "128GB + 16GB (8GB + 8GB extended) or 256GB + 50GB cloud + 16GB (8GB + 8GB extended)",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP main + 2MP with rear flash",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Front",
      "value": "13MP",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Battery",
      "label": "Capacity",
      "value": "5,160mAh",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Battery",
      "label": "Charging",
      "value": "45W wired; 10W wired reverse charging; USB-C",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Software",
      "label": "Software",
      "value": "Android 15 with HiOS 15 at launch; Notebookcheck reports an Android 16 update planned",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Connectivity",
      "label": "Network and wireless",
      "value": "5G+, Wi-Fi dual-band, Bluetooth 5.4, NFC, FM radio, IR blaster, under-display fingerprint, Dolby Atmos speaker, FreeLink",
      "sourceId": "tecno-sa-specs"
    }
  ],
  "sources": [
    {
      "id": "tecno-sa-specs",
      "name": "TECNO Saudi Arabia — POVA Slim 5G tech specs",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/tech-specs/techspecs/pova-slim-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Server-rendered spec page read on 2026-12-20: Android 15, Dimensity 6400 5G+, 164.23 x 75.91 x 5.95 mm, 144Hz 1.5K 3D AMOLED 1224 x 2720, 13MP front, 50MP + 2MP rear, 128GB + 16GB (8GB extended), 5160mAh, 45W, NFC, FM, IR."
    },
    {
      "id": "tecno-sa-product",
      "name": "TECNO Saudi Arabia — POVA Slim 5G product page",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/product-detail/product/pova-slim-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Product page read on 2026-12-20: 5.95mm 'world's slimmest 3D-curved 5G phone', 6.78-inch 144Hz, 4500 nits peak, 1600 nits HBM, IP64, 5160mAh with 45W (57 min to 100%), 10W reverse charging, vapor chamber with graphite (24,532mm² heat-dissipation area), TÜV 5-year fluency claim."
    },
    {
      "id": "beebom",
      "name": "Tecno Pova Slim 5G launched in India with a 5,160mAh battery and 5.95mm thickness",
      "publisher": "Beebom",
      "url": "https://gadgets.beebom.com/news/tecno-pova-slim-5g-launched-india-key-specs-price-availability",
      "accessed": "2026-12",
      "status": "verified",
      "note": "India launch report: 4 September 2025, sale from 8 September 2025 via Flipkart, ₹19,999 for 8GB + 128GB, 156 g, 5.95mm, 5,160mAh with 45W, HiOS 15 / Android 15; no update commitment, only a '5 years of lag-free experience' claim."
    },
    {
      "id": "notebookcheck-review",
      "name": "Slim smartphone, large battery, small price: Tecno Slim 5G review",
      "publisher": "Notebookcheck",
      "url": "https://www.notebookcheck.net/Slim-smartphone-large-battery-small-price-Tecno-Slim-5G-review.1168168.0.html",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Review of the Tecno Slim 5G (sold in Asia as Pova Slim 5G; published 22 November 2025): 158 g, €250, Geekbench 6 multi-core 1,983 (single-core 763), 3DMark Wild Life Extreme Unlimited 363 (on-screen 372), Wild Life Stress Test stability 99.5%, 16 h 39 min Wi-Fi battery test, max video 2K at 30fps, no eSIM, Android 16 update planned and two years of security patches."
    }
  ],
  "factors": {
    "main-sensor-size": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Neither Tecno nor the opened reviews give the optical size of the 50MP main sensor."
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a 50MP + 2MP rear camera setup with no telephoto."
    },
    "ultrawide-resolution": {
      "value": "No ultra-wide camera",
      "measure": 0,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "The spec page lists a 50MP main and a 2MP secondary camera, with no ultra-wide."
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK camera test of the Pova Slim 5G found (December 2026)."
    },
    "max-4k-framerate": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Notebookcheck reports a maximum of 2K at 30fps, which would mean no 4K, but it is a review of the Tecno Slim 5G and Tecno publishes no video modes, so it stays unscored."
    },
    "pro-video-formats": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No opened source lists log or RAW video for this phone."
    },
    "independent-video-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK video test found."
    },
    "display-refresh-rate": {
      "value": "144 Hz",
      "measure": 144,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12"
    },
    "cooling-design": {
      "value": "Vapor chamber listed",
      "measure": "vapor-chamber",
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno's product page says the ultra-slim body still uses a vapor chamber plus a new graphite layer."
    },
    "gpu-benchmark": {
      "value": "3DMark Wild Life Extreme Unlimited: 363 points",
      "measure": 363,
      "evidence": "Independent measurement",
      "reportedBy": "independent",
      "sourceId": "notebookcheck-review",
      "date": "2025-11",
      "note": "Notebookcheck's review of the Tecno Slim 5G (the Pova Slim 5G in Asia): the phone's own row in the Wild Life Extreme Unlimited chart. Its on-screen Wild Life Extreme run gave 372."
    },
    "sustained-performance": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Notebookcheck's review gives no Wild Life Extreme stress-test result for this phone, and Basis scores only that test. Its standard Wild Life stress test showed 99.5% stability, and Steel Nomad Light 98.6%."
    },
    "display-size": {
      "value": "6.78 inches",
      "measure": 6.78,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12"
    },
    "ram": {
      "value": "8 GB (base variant)",
      "measure": 8,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno lists 128GB + 16GB RAM as 8GB physical + 8GB extended (virtual)."
    },
    "base-storage": {
      "value": "128 GB",
      "measure": 128,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "A 256GB version with 50GB cloud storage is also listed."
    },
    "software-support-years": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno publishes no update promise for the Pova Slim 5G (only a '5 years lag-free' claim); Notebookcheck reports an Android 16 update and two years of security patches, which Tecno does not state."
    },
    "cpu-benchmark": {
      "value": "Geekbench 6 multi-core: 1,983 points",
      "measure": 1983,
      "evidence": "Independent measurement",
      "reportedBy": "independent",
      "sourceId": "notebookcheck-review",
      "date": "2025-11",
      "note": "Single-core 763 in the same review."
    },
    "battery-capacity": {
      "value": "5,160 mAh",
      "measure": 5160,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12"
    },
    "wired-charging": {
      "value": "45 W",
      "measure": 45,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12"
    },
    "wireless-charging": {
      "value": "No wireless charging listed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No wireless charging is listed on Tecno's spec or product pages, but no full spec sheet confirms its absence."
    },
    "independent-endurance": {
      "value": "Not measured by GSMArena",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "GSMArena's Active Use Score was not available for this phone; Notebookcheck's own Wi-Fi test lasted 16 h 39 min but is a different test."
    },
    "esim-support": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Notebookcheck lists 'no eSIM' as a drawback, but Tecno's spec pages do not state the SIM type, so it stays unscored."
    },
    "satellite-messaging": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno's pages list no satellite feature, but no full official spec sheet confirms its absence."
    },
    "ip-rating": {
      "value": "IP64",
      "measure": "ip64",
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno's product page lists IP64 dust and water resistance."
    },
    "display-peak-brightness": {
      "value": "4500 nits (manufacturer peak claim)",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno lists 4500 nits peak (1600 nits HBM). Figures of 4,500 nits or more are not comparable with the rubric, so they stay pending with the figure here."
    },
    "launch-price-usd": {
      "value": "No US launch price",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No US launch price found. India launch price was ₹19,999 (8GB + 128GB) per Beebom; Notebookcheck lists €250 import price."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A 50MP main camera with a 2MP helper; no ultra-wide and no telephoto.",
      "chain": {
        "spec": "50MP main + 2MP rear, 13MP front",
        "hardware": "Basic two-camera budget setup",
        "capability": "Decent daylight photos and selfies",
        "benefit": "Everyday photos from a very slim phone",
        "bestFor": "Casual photographers who value a slim body"
      },
      "scenarios": [
        "Daylight photos",
        "Selfies with the 13MP front camera"
      ],
      "limitations": "No ultra-wide or telephoto; sensor size and independent camera score are not confirmed."
    },
    "video": {
      "summary": "Video capability is limited; Notebookcheck reports a 2K 30fps maximum.",
      "chain": {
        "spec": "Video modes not listed by Tecno (Notebookcheck: 2K at 30fps maximum)",
        "hardware": "50MP main camera",
        "capability": "Casual clips",
        "benefit": "Everyday video recording",
        "bestFor": "Casual clip recording"
      },
      "scenarios": [
        "Casual clips",
        "Video calls"
      ],
      "limitations": "Tecno publishes no video modes and there is no independent video test."
    },
    "gaming": {
      "summary": "Dimensity 6400 5G+ with a 144Hz AMOLED screen and a vapor chamber; stable but modest graphics.",
      "chain": {
        "spec": "Dimensity 6400 5G+, 144Hz AMOLED, vapor chamber with graphite",
        "hardware": "Entry-level 5G chipset in a very thin body",
        "capability": "Casual to mid games with steady performance",
        "benefit": "Smooth scrolling and stable frame rates",
        "bestFor": "Casual mobile gamers"
      },
      "scenarios": [
        "Casual and mid-weight games",
        "Short sessions at high refresh"
      ],
      "limitations": "Notebookcheck measured 363 points in Wild Life Extreme Unlimited, so demanding games will need low settings."
    },
    "productivity": {
      "summary": "Android 15 with HiOS 15, 8GB base RAM and a 6.78-inch 1.5K curved screen.",
      "chain": {
        "spec": "HiOS 15 on Android 15, 8GB + 8GB extended RAM, 6.78-inch 1.5K AMOLED",
        "hardware": "Entry-level chip with a large sharp screen",
        "capability": "Everyday apps and reading",
        "benefit": "A comfortable large screen in a phone only 5.95mm thick",
        "bestFor": "Everyday users who want a slim phone"
      },
      "scenarios": [
        "Messaging and browsing",
        "Reading on a sharp curved display"
      ],
      "limitations": "Tecno gives no update commitment; Notebookcheck reports only two years of security patches."
    },
    "battery": {
      "summary": "A 5,160mAh battery with 45W wired charging in a 5.95mm body.",
      "chain": {
        "spec": "5,160mAh, 45W wired, 10W reverse",
        "hardware": "A large cell packed into a very thin body",
        "capability": "Over a day for most users",
        "benefit": "A slim phone; its battery life is not tested yet",
        "bestFor": "Users who want slimness without short battery life"
      },
      "scenarios": [
        "All-day use",
        "Fast top-ups at 45W"
      ],
      "limitations": "Battery life is not tested by GSMArena; no wireless charging is listed."
    }
  },
  "strengths": [
    "Only 5.95mm thick with a 5,160mAh battery.",
    "144Hz 1.5K curved AMOLED.",
    "45W charging and IP64 resistance.",
    "Very stable graphics in Notebookcheck's standard Wild Life stress test (99.5%).",
    "Vapor chamber listed by Tecno."
  ],
  "weaknesses": [
    "No ultra-wide or telephoto camera.",
    "Entry-level Dimensity 6400 chip.",
    "No update commitment from Tecno.",
    "Weight reported inconsistently (156 g vs 158 g)."
  ],
  "verdict": {
    "headline": "A very slim curved-AMOLED phone with a surprisingly big battery and steady performance, held back by a basic camera setup and an entry-level chip.",
    "bestFor": [
      "People who want a slim phone",
      "Casual gamers",
      "Battery-conscious buyers"
    ],
    "avoidIf": [
      "You want an ultra-wide or telephoto camera",
      "You want long update support"
    ],
    "reasonToBuy": "5.95mm thin, 5,160mAh battery, 144Hz AMOLED and IP64.",
    "reasonNotTo": "No ultra-wide or telephoto and no update commitment.",
    "overlookedAdvantage": "Notebookcheck measured 99.5% stability in the standard Wild Life stress test; the Extreme stress test is not yet measured.",
    "overlookedWeakness": "Graphics power is low at 363 points in Wild Life Extreme Unlimited."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#23262b",
    "back": "#3a4a5c",
    "backAccent": "#5d7891",
    "camera": "generic",
    "lenses": 2,
    "screen": [
      "#101418",
      "#1c2530",
      "#080b0f"
    ],
    "verified": null,
    "note": "Nothing verified visually: no browser picture check was possible in this batch, so the drawing stays neutral. Lens count 2 follows the rear cameras listed on the official spec page."
  }
};

export default phone;
