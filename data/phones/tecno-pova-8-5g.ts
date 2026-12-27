import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "tecno-pova-8-5g",
    "brand": "Tecno",
    "model": "Tecno Pova 8 5G",
    "announced": "2026-06-11",
    "released": "2026-06",
    "releaseSourceId": "ubergizmo",
    "displaySize": "6.76 inches",
    "weight": "225 g"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price. Ubergizmo reports the India launch prices at ₹29,999 (6GB + 128GB) and ₹31,999 (8GB + 128GB).",
    "sourceId": "ubergizmo"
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
      "availability": "Listed on Tecno Saudi Arabia's official site. Tecno Egypt's site was not checked for this model."
    },
    "asia": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "5G; exact bands not listed.",
      "charging": "45W wired charging.",
      "availability": "Launched in India in June 2026 at ₹29,999 / ₹31,999 per Ubergizmo (exact sale date not found)."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.76-inch 144Hz FHD+ Eye-Care display, 2344 x 1080",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Display",
      "label": "Display",
      "value": "IPS LCD per Ubergizmo",
      "sourceId": "ubergizmo"
    },
    {
      "group": "Display",
      "label": "Refresh rate",
      "value": "144Hz (also 120 / 90 / 60 / 45Hz); 950 nits HBM and 760 nits typical per Tecno",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Dimensions and weight",
      "value": "165.6 x 78.4 x 8.8 mm; 225 g",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP64 dust and splash resistance",
      "sourceId": "tecno-sa-product"
    },
    {
      "group": "Design",
      "label": "Durability",
      "value": "MIL-STD-810H durability per Ubergizmo",
      "sourceId": "ubergizmo"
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
      "value": "128GB + 12GB (6GB + 6GB extended), 128GB + 16GB (8GB + 8GB extended) or 256GB + 16GB (8GB + 8GB extended)",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Performance",
      "label": "Storage",
      "value": "microSD card slot per Ubergizmo",
      "sourceId": "ubergizmo"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP autofocus main camera",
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
      "value": "5G, Wi-Fi 5, Bluetooth 5.4, NFC, GPS / GLONASS / Beidou / Galileo, side fingerprint, IR blaster, Dolby Atmos",
      "sourceId": "tecno-sa-specs"
    }
  ],
  "sources": [
    {
      "id": "tecno-sa-product",
      "name": "TECNO Saudi Arabia — POVA 8 5G product page",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/product-detail/product/pova-8-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Rendered product page read in a browser on 2026-12-21: IP64 rating (dust sealed, protected from water splashes)."
    },
    {
      "id": "tecno-sa-specs",
      "name": "TECNO Saudi Arabia — POVA 8 5G tech specs",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/tech-specs/techspecs/pova-8-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Server-rendered spec page read on 2026-12-20: HiOS 16 / Android 16, Dimensity 7100 (6nm, up to 2.4GHz, Mali-G610 MC2), 165.6 x 78.4 x 8.8 mm, 225 g, 6.76-inch 144Hz display 2344 x 1080 (950 nits HBM, 760 typical), 13MP front, 50MP AF rear, 128GB + 12GB (6GB + 6GB extended) base, 8000mAh, 45W, NFC, IR blaster."
    },
    {
      "id": "ubergizmo",
      "name": "TECNO Pova 8 5G: 8,000 mAh Battery, 144 Hz Display And Sub $320 Price",
      "publisher": "Ubergizmo",
      "url": "https://www.ubergizmo.com/2026/06/tecno-pova-8-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Launch report dated 11 June 2026: India launch at ₹29,999 (6GB + 128GB) and ₹31,999 (8GB + 128GB); 6.76-inch IPS LCD FHD+ 144Hz, 950 nits; Dimensity 7100; microSD expansion; IP64 and MIL-STD-810H; 8,000mAh with 45W; 225 g; no release dates announced for other markets."
    },
    {
      id: "gsmarena-performance",
      name: "GSMArena — full review (performance page)",
      publisher: "GSMArena",
      url: "https://www.gsmarena.com/tecno_pova_8-review-2975p4.php",
      accessed: "2026-12",
      status: "verified",
      note: "Geekbench 6 multi-core and 3DMark Wild Life Extreme charts.",
    },
    {
      id: "gsmarena-tests",
      name: "GSMArena — full review (phone page, Our Tests)",
      publisher: "GSMArena",
      url: "https://www.gsmarena.com/tecno_pova_8_5g-14714.php",
      accessed: "2026-12",
      status: "verified",
      note: "Active Use Score 17:17h.",
    }
  ],
  "factors": {
    "main-sensor-size": {
      "value": "1/1.95-inch type (Sony LYTIA 600, 50 MP)",
      "measure": 0.513,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's product page: \"LYTIA 600 sensor is Sony's latest 1/1.95-inch sensor\", for the 50MP main camera (read 2026-12-21)."
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a single 50MP autofocus rear camera."
    },
    "ultrawide-resolution": {
      "value": "No ultra-wide camera",
      "measure": 0,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a single 50MP autofocus rear camera."
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK camera test of the Pova 8 5G found (December 2026)."
    },
    "max-4k-framerate": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno publishes no video modes for the Pova 8 5G."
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
      "value": "Graphite heat-dissipation film (Tecno claim)",
      "measure": "graphite",
      "evidence": "Manufacturer claim",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-product",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's product page lists a \"3D Cooling System\" with \"15000mm² Graphite Heat Dissipation Film\" and no vapor chamber (read 2026-12-21)."
    },
    "gpu-benchmark": {
      value: "3DMark Wild Life Extreme: 695 points",
      measure: 695,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "gsmarena-performance",
      date: "2026-12-27",
      note: "Read from GSMArena's 3DMark Wild Life Extreme chart.",
    },
    "sustained-performance": {
      value: "98.8% GPU stability (lowest run vs best run)",
      measure: 98.8,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "gsmarena-performance",
      date: "2026-12-27",
      note: "GSMArena's 3DMark Wild Life Extreme chart: lowest run 687 divided by best run 695.",
    },
    "display-size": {
      "value": "6.76 inches",
      "measure": 6.76,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12"
    },
    "ram": {
      "value": "6 GB (base variant)",
      "measure": 6,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno lists 128GB + 12GB RAM as 6GB physical + 6GB extended (virtual); the other versions have 8GB physical + 8GB extended."
    },
    "base-storage": {
      "value": "128 GB",
      "measure": 128,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "The spec page also lists a 256GB version."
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
      value: "Geekbench 6 multi-core: 2,914 points",
      measure: 2914,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "gsmarena-performance",
      date: "2026-12-27",
      note: "Read from GSMArena's Geekbench 6 multi-core chart.",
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
      value: "GSMArena Active Use Score: 17:17h",
      measure: 17.28,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "gsmarena-tests",
      date: "2026-12-27",
      note: "Tested on the version Basis scores.",
    },
    "esim-support": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No opened source states the SIM type or eSIM support for the Pova 8 5G."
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
      "note": "Tecno Saudi Arabia's product page: \"Our IP64-rated engineering ensures your device stays sealed against harmful dust and protected from water splashes\" (read 2026-12-21)."
    },
    "display-peak-brightness": {
      "value": "Not listed as peak",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno lists 950 nits in high brightness mode (HBM) and 760 nits typical, not a peak figure."
    },
    "launch-price-usd": {
      "value": "No US launch price",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No US launch price found. India launch prices were ₹29,999 (6GB + 128GB) and ₹31,999 (8GB + 128GB) per Ubergizmo."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A single 50MP autofocus camera; no ultra-wide and no telephoto.",
      "chain": {
        "spec": "50MP autofocus rear, 13MP front",
        "hardware": "Single-camera mid-range setup",
        "capability": "Decent daylight shots and selfies",
        "benefit": "Simple point-and-shoot photos without a flagship",
        "bestFor": "Casual photographers who prioritise battery and screen"
      },
      "scenarios": [
        "Daylight photos",
        "Selfies with the 13MP front camera"
      ],
      "limitations": "No ultra-wide or telephoto, and no independent camera score yet."
    },
    "video": {
      "summary": "Basic video recording; Tecno publishes no video modes.",
      "chain": {
        "spec": "Video modes not published by Tecno",
        "hardware": "50MP main camera",
        "capability": "Casual clips only",
        "benefit": "Records everyday video",
        "bestFor": "Casual clip recording"
      },
      "scenarios": [
        "Casual clips",
        "Video calls"
      ],
      "limitations": "Tecno publishes no video modes and there is no independent video test."
    },
    "gaming": {
      "summary": "Dimensity 7100 with a 144Hz screen: modest graphics speed (695 points in Wild Life Extreme) that holds steady.",
      "chain": {
        "spec": "Dimensity 7100, Mali-G610 MC2, 144Hz display",
        "hardware": "Mid-range 6 nm chipset",
        "capability": "Casual to mid games on a high-refresh screen",
        "benefit": "Smooth scrolling and playable frame rates",
        "bestFor": "Casual mobile gamers"
      },
      "scenarios": [
        "Casual and mid-weight games",
        "High-refresh scrolling"
      ],
      "limitations": "695 points in Wild Life Extreme is low for demanding 3D games; cooling is graphite film, not a vapor chamber."
    },
    "productivity": {
      "summary": "Android 16 with HiOS 16, 6GB base RAM and expandable storage on a 6.76-inch screen.",
      "chain": {
        "spec": "HiOS 16 on Android 16, 6GB + 6GB extended RAM, 6.76-inch FHD+",
        "hardware": "Mid-range chip with a large screen",
        "capability": "Everyday apps and reading",
        "benefit": "Room for apps and files with microSD expansion per Ubergizmo",
        "bestFor": "Everyday users"
      },
      "scenarios": [
        "Messaging and browsing",
        "Reading on a large screen"
      ],
      "limitations": "Tecno promises 2 Android generations and 3 years of security patches, a short window."
    },
    "battery": {
      "summary": "An 8,000mAh battery with 45W wired charging.",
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
      "limitations": "No wireless charging is listed."
    }
  },
  "strengths": [
    "Huge 8,000mAh battery with 45W charging.",
    "144Hz FHD+ display.",
    "NFC and IR blaster.",
    "Android 16 with HiOS 16.",
    "microSD expansion per Ubergizmo."
  ],
  "weaknesses": [
    "Heavy at 225 g and 8.8 mm thick.",
    "Single rear camera.",
    "Only 2 Android generations promised.",
    "No independent camera or video test yet."
  ],
  "verdict": {
    "headline": "A battery-first 5G phone with an 8,000mAh cell and a 144Hz screen, but a heavy body, a single camera and thin independent testing.",
    "bestFor": [
      "Battery-first buyers",
      "Casual gamers",
      "People who want storage expansion"
    ],
    "avoidIf": [
      "You want a slim light phone",
      "You want a long update promise"
    ],
    "reasonToBuy": "8,000mAh battery, 144Hz display and 45W charging.",
    "reasonNotTo": "It weighs 225 g and has a single camera.",
    "overlookedAdvantage": "Storage can be expanded with a microSD card, per Ubergizmo.",
    "overlookedWeakness": "Graphics speed is low for demanding 3D games."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#23262b",
    "back": "#5a4632",
    "backAccent": "#c9803a",
    "camera": "generic",
    "lenses": 1,
    "screen": [
      "#101418",
      "#1c2530",
      "#080b0f"
    ],
    "verified": null,
    "note": "Nothing verified visually: no browser picture check was possible in this batch, so the drawing stays neutral. Lens count 1 follows the rear cameras listed on the official spec page."
  }
};

export default phone;
