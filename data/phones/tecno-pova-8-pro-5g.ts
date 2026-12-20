import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "tecno-pova-8-pro-5g",
    "brand": "Tecno",
    "model": "Tecno Pova 8 Pro 5G",
    "announced": "2026-08-18",
    "released": "2026-08-21",
    "releaseSourceId": "fonearena",
    "displaySize": "6.78 inches",
    "weight": "189 g"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price. FoneArena reports the India launch price at ₹49,999 (8GB + 256GB) and ₹54,999 (12GB + 512GB), with a ₹3,000 launch cashback offer.",
    "sourceId": "fonearena"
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
      "bands": "5G listed on Tecno Saudi Arabia's spec page; exact bands not listed.",
      "charging": "45W wired charging (Tecno Super Charge).",
      "availability": "Listed on Tecno Saudi Arabia's official site. Not listed on Tecno Egypt's site when checked (December 2026)."
    },
    "asia": {
      "sim": "Hybrid dual SIM (nano + nano / microSD) per FoneArena's India spec list.",
      "bands": "5G; exact bands not listed.",
      "charging": "45W wired charging.",
      "availability": "Launched in India on 18 August 2026 (sale from 21 August) at ₹49,999 / ₹54,999."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.78-inch 144Hz HyperLux AMOLED, 2644 x 1208, Corning Gorilla Glass 7i",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Display",
      "label": "Refresh rate",
      "value": "144Hz (also 120 / 90 / 60Hz); 1600 nits HBM, 4500 nits peak per Tecno",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Dimensions and weight",
      "value": "162.48 x 77.27 x 7.39 mm; 189 g",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP69K / IP69 / IP68 / IP66 listed by Tecno",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Performance",
      "label": "Chip",
      "value": "MediaTek Dimensity 7400 Ultimate 5G (4 nm, octa-core up to 2.6GHz, Mali-G615 MC2) with Tecno P1 graphics chip",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Performance",
      "label": "Memory and storage",
      "value": "256GB + 16GB (8GB + 8GB extended), 256GB + 24GB (12GB + 12GB extended) or 512GB + 24GB",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP main (Sony LYTIA 700C, OIS) + 8MP ultra-wide",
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
      "value": "6,500mAh",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Battery",
      "label": "Charging",
      "value": "45W wired; USB-C",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Software",
      "label": "Software",
      "value": "Android 16 with HiOS 16; 2 Android generations and 3 years of security patches per Tecno's product page",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Connectivity",
      "label": "Network and wireless",
      "value": "5G, Wi-Fi 6, Bluetooth 5.4, NFC, GPS / GLONASS / Beidou / Galileo, under-display fingerprint, IR blaster, Dolby Atmos stereo",
      "sourceId": "tecno-sa-specs"
    }
  ],
  "sources": [
    {
      "id": "tecno-sa-specs",
      "name": "TECNO Saudi Arabia — POVA 8 Pro 5G tech specs",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/tech-specs/techspecs/pova-8-pro-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Server-rendered spec page read on 2026-12-20: HiOS 16 / Android 16, Dimensity 7400 Ultimate, 162.48 x 77.27 x 7.39 mm, 189 g, 6.78-inch 144Hz AMOLED 2644 x 1208 (700 nits normal, 1600 HBM, 4500 peak), 13MP front, 50MP OIS + 8MP ultra-wide rear, 256GB + 16GB (8GB + 8GB extended) base, 6500mAh, 45W, NFC, IR."
    },
    {
      "id": "tecno-sa-product",
      "name": "TECNO Saudi Arabia — POVA 8 Pro 5G product page",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/product-detail/product/pova-8-pro-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Product page read on 2026-12-20: IP69K/69/68/66, Sony LYTIA 700C 50MP OIS main camera, 5000mm² vapor chamber ('5K IceShield VC Cooling System'), 1,010,744 AnTuTu (Tecno's own figure), 144FPS gaming claims, and the line 'Enjoy 2-generation Android updates and 3 years of security patches'."
    },
    {
      "id": "fonearena",
      "name": "POVA 8 Pro 5G with 6.78″ 1.5K 144Hz AMOLED display, IP69K ratings, 6500mAh battery launched in India",
      "publisher": "FoneArena",
      "url": "https://www.fonearena.com/blog/489731/pova-8-pro-5g-price-india-specifications.html",
      "accessed": "2026-12",
      "status": "verified",
      "note": "India launch report (18 August 2026): sale from 21 August via Flipkart; ₹49,999 (8GB + 256GB), ₹54,999 (12GB + 512GB); main sensor f/1.88; 8MP f/2.2 ultra-wide; Android 16 / HiOS 16; hybrid dual SIM; its video line is internally inconsistent (2K 30fps listed, body text mentions 4K)."
    }
  ],
  "factors": {
    "main-sensor-size": {
      "value": "1/1.56-inch type (Sony LYTIA 700C, 50 MP)",
      "measure": 0.641,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's product page: \"This advanced 1/1.56-inch imaging sensor\" (Sony LYTIA 700C), read 2026-12-21."
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a 50MP main and 8MP ultra-wide on the rear, with no telephoto."
    },
    "ultrawide-resolution": {
      "value": "8 MP",
      "measure": 8,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "The spec page lists an 8MP ultra-wide camera (FoneArena: f/2.2)."
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK camera test of the Pova 8 Pro 5G found (December 2026)."
    },
    "max-4k-framerate": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No Tecno page lists video modes; FoneArena's spec list says 2K at 30fps but its text mentions 4K, so the 4K rate is unconfirmed."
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
      "note": "Tecno's product page describes a 5000mm² vapor chamber (5K IceShield VC Cooling System)."
    },
    "gpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent 3DMark Wild Life Extreme result found for the Dimensity 7400 Ultimate in this phone."
    },
    "sustained-performance": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent stress-test result found."
    },
    "display-size": {
      "value": "6.78 inches",
      "measure": 6.78,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12"
    },
    "ram": {
      "value": "8 GB (base variant)",
      "measure": 8,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno lists 256GB + 16GB RAM as 8GB physical + 8GB extended (virtual); the larger versions are 12GB + 12GB extended."
    },
    "base-storage": {
      "value": "256 GB",
      "measure": 256,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "The spec page lists 256GB and 512GB versions."
    },
    "software-support-years": {
      "value": "2 Android generations and 3 years of security patches",
      "measure": 2,
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno's product page: '2-generation Android updates and 3 years of security patches'. Basis scores the period covered by both OS and security updates (2 years)."
    },
    "cpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent Geekbench 6 multi-core result found. Tecno's own figure is 1,010,744 AnTuTu."
    },
    "battery-capacity": {
      "value": "6,500 mAh",
      "measure": 6500,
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
      "note": "GSMArena's Active Use Score was not available for this phone."
    },
    "esim-support": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno's spec page does not list SIM type; FoneArena reports hybrid dual SIM (nano + nano / microSD) for India but no official source confirms eSIM status."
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
      "value": "IP69K / IP69 / IP68 / IP66",
      "measure": "ip69",
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno's product page lists IP69K/69/68/66 dust and water resistance."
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
      "note": "No US launch price found. India launch prices were ₹49,999 (8GB + 256GB) and ₹54,999 (12GB + 512GB) per FoneArena."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A 50MP OIS main camera plus an 8MP ultra-wide; no telephoto and no independent camera test.",
      "chain": {
        "spec": "50MP Sony LYTIA 700C with OIS, 8MP ultra-wide, 13MP front",
        "hardware": "Two rear cameras with optical stabilisation on the main",
        "capability": "Steadier low-light and general shots from the main camera, plus wide framing",
        "benefit": "More flexible photos than a single-camera budget phone",
        "bestFor": "Everyday photographers who want an OIS main camera at a mid-range price"
      },
      "scenarios": [
        "Daylight and evening photos with OIS help",
        "Wide group shots"
      ],
      "limitations": "No telephoto, and no independent camera score yet."
    },
    "video": {
      "summary": "Video modes are not published by Tecno, so the maximum resolution is unconfirmed.",
      "chain": {
        "spec": "OIS main camera; video modes not listed by Tecno",
        "hardware": "50MP main with OIS",
        "capability": "Stabilised clips; maximum resolution unconfirmed",
        "benefit": "Steadier handheld video than a non-OIS phone",
        "bestFor": "Casual video recording"
      },
      "scenarios": [
        "Handheld clips",
        "Video calls with the 13MP front camera"
      ],
      "limitations": "FoneArena's own pages disagree on 2K versus 4K, so no video rate is scored."
    },
    "gaming": {
      "summary": "Dimensity 7400 Ultimate with a vapor chamber and Tecno's P1 graphics chip aimed at smooth games.",
      "chain": {
        "spec": "Dimensity 7400 Ultimate 5G, Tecno P1 graphics chip, 144Hz AMOLED, 5000mm² vapor chamber",
        "hardware": "Upper mid-range chipset with a listed vapor chamber and a 144Hz screen",
        "capability": "Smooth frame rates in popular games where supported",
        "benefit": "A high-refresh screen and cooling for longer sessions",
        "bestFor": "Mobile gamers on a mid-range budget"
      },
      "scenarios": [
        "PUBG Mobile and similar shooters",
        "Long sessions with a cooled chip"
      ],
      "limitations": "No independent GPU or stress-test results were found; Tecno's frame-rate claims depend on game updates."
    },
    "productivity": {
      "summary": "Android 16 with HiOS 16, 8GB base RAM and 256GB storage on a large 6.78-inch screen.",
      "chain": {
        "spec": "Android 16 / HiOS 16, 8GB + 8GB extended RAM, 256GB storage, 6.78-inch AMOLED",
        "hardware": "Mid-range chip with a large screen",
        "capability": "Comfortable multitasking and reading",
        "benefit": "Space for apps and files without a flagship price",
        "bestFor": "Students and everyday users"
      },
      "scenarios": [
        "Messaging and browsing",
        "Reading documents on a large display"
      ],
      "limitations": "Only 2 Android generations and 3 years of security patches are promised."
    },
    "battery": {
      "summary": "A 6,500mAh battery with 45W wired charging.",
      "chain": {
        "spec": "6,500mAh, 45W wired",
        "hardware": "Large cell with a 45W charger",
        "capability": "A full day or more for most users",
        "benefit": "Fewer charging stops",
        "bestFor": "Heavy users who want long battery life"
      },
      "scenarios": [
        "All-day use",
        "Quick top-ups at 45W"
      ],
      "limitations": "Battery life is not independently tested and no wireless charging is listed."
    }
  },
  "strengths": [
    "Large 6,500mAh battery with 45W charging.",
    "144Hz AMOLED with Gorilla Glass 7i.",
    "OIS main camera plus an ultra-wide.",
    "IP69K / IP69 / IP68 / IP66 listed by Tecno.",
    "Vapor chamber cooling and a Dimensity 7400 Ultimate chip."
  ],
  "weaknesses": [
    "No telephoto camera.",
    "Only 2 Android generations promised.",
    "No independent camera, video, battery or performance tests found.",
    "Tecno's own pages do not state the video resolution."
  ],
  "verdict": {
    "headline": "A mid-range gaming-leaning phone with a big battery, 144Hz AMOLED, vapor chamber and an OIS main camera — thinly tested so far.",
    "bestFor": [
      "Mobile gamers",
      "Battery-first buyers",
      "People who want a rugged body"
    ],
    "avoidIf": [
      "You want a telephoto camera",
      "You want long update support"
    ],
    "reasonToBuy": "6,500mAh, 45W, 144Hz AMOLED, vapor chamber and IP69K in a 189 g body.",
    "reasonNotTo": "Update promise is short and independent tests are still missing.",
    "overlookedAdvantage": "Tecno lists a 5000mm² vapor chamber to spread heat during long sessions.",
    "overlookedWeakness": "Video capability is not documented by Tecno."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#23262b",
    "back": "#3a4a44",
    "backAccent": "#5f7a70",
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
