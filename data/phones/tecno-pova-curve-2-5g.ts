import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "tecno-pova-curve-2-5g",
    "brand": "Tecno",
    "model": "Tecno Pova Curve 2 5G",
    "announced": "2026-02-13",
    "released": "2026-02-20",
    "releaseSourceId": "fonearena",
    "displaySize": "6.78 inches",
    "weight": "195 g"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price. FoneArena reports the India launch price at ₹27,999 (8GB + 128GB) and ₹29,999 (8GB + 256GB).",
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
      "charging": "45W wired charging (Tecno Fast Charge).",
      "availability": "Listed on Tecno Saudi Arabia's official site. Tecno Egypt's site was not checked for this model."
    },
    "asia": {
      "sim": "Dual SIM (nano + nano) per FoneArena's India spec list.",
      "bands": "5G SA/NSA with 20 5G bands per FoneArena (India).",
      "charging": "45W wired charging.",
      "availability": "Launched in India on 13 February 2026 (sale from 20 February) at ₹27,999 / ₹29,999."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.78-inch 144Hz curved AMOLED, Corning Gorilla Glass 7i",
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
      "label": "Dimensions",
      "value": "162.7 x 77.2 x 7.42 mm",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Weight",
      "value": "195 g per FoneArena (Tecno publishes no weight)",
      "sourceId": "fonearena"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP64 dust and splash resistance",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Performance",
      "label": "Chip",
      "value": "MediaTek Dimensity 7100 5G (6 nm, octa-core up to 2.4GHz, Mali-G610 MC2)",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Performance",
      "label": "Memory and storage",
      "value": "128GB + 16GB (8GB + 8GB extended), 256GB + 16GB (8GB + 8GB extended) or 256GB + 24GB (12GB + 12GB extended)",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP main + 2MP",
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
      "value": "8,000mAh",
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
      "value": "Android 16 with HiOS 16",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Connectivity",
      "label": "Network and wireless",
      "value": "5G, Bluetooth 5.4, NFC, GPS / GLONASS / Beidou / Galileo, under-display fingerprint, IR blaster, Dolby Atmos",
      "sourceId": "tecno-sa-specs"
    }
  ],
  "sources": [
    {
      "id": "tecno-sa-product",
      "name": "TECNO Saudi Arabia — POVA Curve 2 5G product page",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/product-detail/product/pova-curve-2-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Rendered product page read in a browser on 2026-12-21: IP64 dust and splash resistance (tested in controlled laboratory conditions)."
    },
    {
      "id": "tecno-sa-specs",
      "name": "TECNO Saudi Arabia — POVA Curve 2 5G tech specs",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/tech-specs/techspecs/pova-curve-2-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Server-rendered spec page read on 2026-12-20: Android 16 / HiOS 16, Dimensity 7100 (6nm, up to 2.4GHz, Mali-G610 MC2), 162.7 x 77.2 x 7.42 mm, 6.78-inch 144Hz curved AMOLED (4500 nits peak, 1600 HBM), 13MP front, 50MP + 2MP rear, 128GB + 16GB (8GB extended) base, 8000mAh, 45W, NFC, IR. Its product page was a JavaScript shell with no readable figures."
    },
    {
      "id": "fonearena",
      "name": "TECNO POVA Curve 2 5G launched in India starting at Rs. 27,999",
      "publisher": "FoneArena",
      "url": "https://www.fonearena.com/blog/475424/tecno-pova-curve-2-5g-price-india-specifications.html",
      "accessed": "2026-12",
      "status": "verified",
      "note": "India launch report (13 February 2026): sale from 20 February via Flipkart; ₹27,999 (8GB + 128GB) and ₹29,999 (8GB + 256GB); 7.42mm, 195 g; IP64; 50MP f/1.7 + 2MP macro; 2K 30fps video; 8GB LPDDR5X, UFS 2.2; two major Android OS upgrades."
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
      "note": "No opened source gives the optical size of the 50MP main sensor."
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
      "note": "The spec page lists a 50MP main and a 2MP secondary camera (FoneArena: a macro sensor), with no ultra-wide."
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK camera test of the Pova Curve 2 5G found (December 2026)."
    },
    "max-4k-framerate": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "FoneArena lists 2K video at 30fps, which would mean no 4K, but Tecno publishes no video modes, so it stays unscored."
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
      "value": "Not stated by Tecno",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No cooling system was found on the pages that could be read; Tecno's product page for this model did not render without JavaScript."
    },
    "gpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent 3DMark Wild Life Extreme result found for the Dimensity 7100 in this phone."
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
      "note": "Tecno lists 128GB + 16GB RAM as 8GB physical + 8GB extended (virtual); FoneArena confirms 8GB of LPDDR5X."
    },
    "base-storage": {
      "value": "128 GB",
      "measure": 128,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "The spec page also lists 256GB versions."
    },
    "software-support-years": {
      "value": "2 Android generations and 3 years of security patches",
      "measure": 2,
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's product page: \"Enjoy 2-generation Android updates and 3 years of security patches\" (read 2026-12-21). Basis scores the period covered by both OS and security updates (2 years)."
    },
    "cpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent Geekbench 6 multi-core result found."
    },
    "battery-capacity": {
      "value": "8,000 mAh",
      "measure": 8000,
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
      "note": "No wireless charging is listed on Tecno's spec page, but no full spec sheet confirms its absence."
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
      "note": "FoneArena lists dual SIM (nano + nano) for India, but Tecno's spec pages do not state the SIM type, so eSIM status stays unscored."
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
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's product page: \"tested in controlled laboratory conditions and meets the IP64 rating\" (read 2026-12-21)."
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
      "note": "No US launch price found. India launch prices were ₹27,999 (8GB + 128GB) and ₹29,999 (8GB + 256GB) per FoneArena."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A 50MP main camera with a 2MP helper; no ultra-wide and no telephoto.",
      "chain": {
        "spec": "50MP main + 2MP rear, 13MP front",
        "hardware": "Basic two-camera budget setup",
        "capability": "Decent daylight photos and selfies",
        "benefit": "Everyday photos without a flagship",
        "bestFor": "Casual photographers who prioritise battery and screen"
      },
      "scenarios": [
        "Daylight photos",
        "Selfies with the 13MP front camera"
      ],
      "limitations": "No ultra-wide or telephoto; sensor size and independent camera score are not confirmed."
    },
    "video": {
      "summary": "Video capability is limited; FoneArena lists 2K at 30fps.",
      "chain": {
        "spec": "Video modes not listed by Tecno (FoneArena: 2K at 30fps)",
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
      "summary": "Dimensity 7100 with a 144Hz curved AMOLED screen; no independent graphics results yet.",
      "chain": {
        "spec": "Dimensity 7100, Mali-G610 MC2, 144Hz AMOLED, 8GB LPDDR5X",
        "hardware": "Mid-range 6 nm chipset",
        "capability": "Casual to mid games on a high-refresh screen",
        "benefit": "Smooth scrolling and playable frame rates",
        "bestFor": "Casual mobile gamers"
      },
      "scenarios": [
        "Casual and mid-weight games",
        "High-refresh scrolling"
      ],
      "limitations": "No independent GPU or stress-test results were found and no cooling system is confirmed."
    },
    "productivity": {
      "summary": "Android 16 with HiOS 16, 8GB base RAM and a large 6.78-inch AMOLED screen.",
      "chain": {
        "spec": "HiOS 16 on Android 16, 8GB + 8GB extended RAM, 6.78-inch AMOLED",
        "hardware": "Mid-range chip with a large sharp screen",
        "capability": "Everyday apps and reading",
        "benefit": "A comfortable large screen at a mid-range price",
        "bestFor": "Everyday users"
      },
      "scenarios": [
        "Messaging and browsing",
        "Reading on a sharp curved display"
      ],
      "limitations": "Tecno promises 2 Android generations and 3 years of security patches, a short window."
    },
    "battery": {
      "summary": "An 8,000mAh battery with 45W wired charging in a 7.42mm body.",
      "chain": {
        "spec": "8,000mAh, 45W wired",
        "hardware": "Very large cell with a 45W charger",
        "capability": "Long use between charges",
        "benefit": "Rarely needs charging",
        "bestFor": "Heavy users who want maximum battery life"
      },
      "scenarios": [
        "Long days away from a charger",
        "Quick top-ups at 45W"
      ],
      "limitations": "Battery life is not tested by GSMArena; no wireless charging is listed."
    }
  },
  "strengths": [
    "Huge 8,000mAh battery in a 7.42mm body.",
    "144Hz curved AMOLED with Gorilla Glass 7i.",
    "45W charging.",
    "IP64 dust and splash resistance.",
    "Android 16 with HiOS 16."
  ],
  "weaknesses": [
    "No ultra-wide or telephoto camera.",
    "No cooling system stated, and only 2 Android generations promised.",
    "No independent camera, video, battery or performance tests found."
  ],
  "verdict": {
    "headline": "A battery-first phone with an 8,000mAh cell, 144Hz curved AMOLED and a thin body, but a basic camera setup and thin independent testing.",
    "bestFor": [
      "Battery-first buyers",
      "Screen-focused users",
      "Casual gamers"
    ],
    "avoidIf": [
      "You want an ultra-wide or telephoto camera",
      "You want a long update promise"
    ],
    "reasonToBuy": "8,000mAh battery, 144Hz AMOLED and 45W charging at around ₹27,999 in India.",
    "reasonNotTo": "A basic two-camera setup and a short update promise.",
    "overlookedAdvantage": "A very large battery in a body only 7.42mm thick.",
    "overlookedWeakness": "Graphics and sustained performance are untested."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#23262b",
    "back": "#4a3f66",
    "backAccent": "#7a6aa0",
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
