import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "tecno-spark-50-5g",
    "brand": "Tecno",
    "model": "Tecno Spark 50 5G",
    "announced": "2026-03-27",
    "released": "2026-04-03",
    "releaseSourceId": "beebom",
    "displaySize": "6.78 inches",
    "weight": "Not published by Tecno"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price. Beebom reports the India launch price at ₹16,999 (4GB + 128GB) and ₹18,999 (6GB + 128GB).",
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
      "bands": "5G and 5G+ listed on Tecno Saudi Arabia's spec page; exact bands not listed.",
      "charging": "45W wired charging (Tecno Super Charging).",
      "availability": "Listed on Tecno Saudi Arabia's official site (the 4G Spark 50 is the model listed on Tecno Egypt)."
    },
    "asia": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Multiple 5G bands per Beebom's India report; exact bands not listed.",
      "charging": "45W wired charging.",
      "availability": "Launched in India on 27 March 2026 (sale from 3 April) at ₹16,999 / ₹18,999."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.78-inch HD+ 720 x 1576 IPS LCD",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Display",
      "label": "Refresh rate",
      "value": "120Hz",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Display",
      "label": "Brightness",
      "value": "240Hz touch sampling and up to 560 nits per Beebom",
      "sourceId": "beebom"
    },
    {
      "group": "Design",
      "label": "Dimensions and weight",
      "value": "167.9 x 79.3 x 8.18 mm; Tecno publishes no weight",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP64 dust and splash resistance per Tecno; military-grade shock-resistance certification claimed",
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
      "value": "128GB + 12GB (8GB extended), 128GB + 18GB (12GB extended), 256GB + 18GB (12GB extended) or 256GB + 24GB (16GB extended)",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP with rear flash",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Camera",
      "label": "Front",
      "value": "8MP with front flash",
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
      "value": "Android 16",
      "sourceId": "tecno-sa-specs"
    },
    {
      "group": "Connectivity",
      "label": "Network and wireless",
      "value": "5G, dual-band Wi-Fi, Bluetooth 5.4, NFC, FM radio, IR blaster, DTS speakers, side fingerprint, FreeLink 2.0",
      "sourceId": "tecno-sa-specs"
    }
  ],
  "sources": [
    {
      "id": "tecno-sa-specs",
      "name": "TECNO Saudi Arabia — SPARK 50 5G tech specs",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/tech-specs/techspecs/spark-50-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Server-rendered spec page read on 2026-12-20: Android 16, Dimensity 6400 5G+, 167.9 x 79.3 x 8.18 mm, 6.78-inch 120Hz HD 720 x 1576, 8MP front, 50MP rear, 128GB + 12GB (8GB extended) base, 6500mAh, 45W, NFC, FM, IR, FreeLink 2.0, DTS, side fingerprint."
    },
    {
      "id": "tecno-sa-product",
      "name": "TECNO Saudi Arabia — SPARK 50 5G product page",
      "publisher": "Tecno",
      "url": "https://www.tecno.com/sa-en/phones/product-detail/product/spark-50-5g/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Product page read on 2026-12-20: 6500mAh with 45W, IP64, military-grade shock-resistance certification, AnTuTu 450,000+ (Tecno's own figure), 5-year TÜV lag-free claim, 15 hours YouTube and 9 hours PUBG (Tecno lab), 120Hz 6.78-inch display, 50MP camera with FlashSnap."
    },
    {
      "id": "beebom",
      "name": "Tecno Spark 50 5G launched in India with Dimensity 6400 and 6,500mAh battery",
      "publisher": "Beebom",
      "url": "https://gadgets.beebom.com/news/tecno-spark-50-5g-launched-in-india-key-specifications-price-sale-date",
      "accessed": "2026-12",
      "status": "verified",
      "note": "India launch report (updated 27 March 2026): sale from 3 April 2026 via Flipkart; ₹16,999 (4GB + 128GB) and ₹18,999 (6GB + 128GB); 6.78-inch HD+ 120Hz IPS LCD with 240Hz touch sampling and up to 560 nits; 50MP f/1.85 main; 8MP front; UFS 2.2; 3.5mm headphone jack; side fingerprint."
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
      "note": "Tecno and the opened reviews list no sensor size for the 50MP main camera."
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a single rear camera (50MP with flash)."
    },
    "ultrawide-resolution": {
      "value": "No ultra-wide camera",
      "measure": 0,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno Saudi Arabia's spec page lists a single rear camera (50MP with flash)."
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No DXOMARK camera test of the Spark 50 5G found (December 2026)."
    },
    "max-4k-framerate": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno publishes no video modes for the Spark 50 5G."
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
      "value": "120 Hz",
      "measure": 120,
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
      "note": "No cooling system is listed for the Spark 50 5G."
    },
    "gpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent 3DMark Wild Life Extreme result found for the Dimensity 6400 in this phone."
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
      "value": "4 GB (base variant)",
      "measure": 4,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "tecno-sa-specs",
      "date": "2026-12",
      "note": "Tecno lists 128GB + 12GB RAM, of which 8GB is extended (virtual), so the base model has 4GB of physical RAM; Beebom lists 4GB and 6GB versions for India."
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
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno publishes no update promise for the Spark 50 5G."
    },
    "cpu-benchmark": {
      "value": "Not measured",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent Geekbench 6 multi-core result found. Tecno's own figure is 450,000+ AnTuTu."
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
      "note": "GSMArena's Active Use Score was not available for this phone. Tecno claims 15 hours of YouTube playback (lab)."
    },
    "esim-support": {
      "value": "Not confirmed",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No opened source states the SIM type or eSIM support for the Spark 50 5G."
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
      "value": "Not listed by Tecno",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Tecno lists no peak-brightness figure; Beebom reports up to 560 nits, a review figure rather than an official specification."
    },
    "launch-price-usd": {
      "value": "No US launch price",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No US launch price found. India launch prices were ₹16,999 (4GB + 128GB) and ₹18,999 (6GB + 128GB) per Beebom."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A single 50MP camera with AI-assisted shooting; adequate for daylight.",
      "chain": {
        "spec": "50MP f/1.85 rear, 8MP front, FlashSnap AI",
        "hardware": "Single-camera budget setup",
        "capability": "Decent daylight shots and fast captures",
        "benefit": "Simple point-and-shoot photos without a flagship",
        "bestFor": "Casual photographers on a tight budget"
      },
      "scenarios": [
        "Daylight photos",
        "FlashSnap captures of moving moments"
      ],
      "limitations": "No ultra-wide or telephoto; sensor size and independent camera score are not confirmed."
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
      "summary": "Dimensity 6400 5G+ with a 120Hz screen; fine for casual games.",
      "chain": {
        "spec": "Dimensity 6400 5G+, 120Hz LCD",
        "hardware": "Entry-level 5G chipset",
        "capability": "Casual games at playable rates",
        "benefit": "WhatsApp, TikTok and light games run fine",
        "bestFor": "Light mobile gamers"
      },
      "scenarios": [
        "Casual games",
        "Social media and video apps"
      ],
      "limitations": "No independent GPU or stress-test results were found; the 720p screen limits sharpness."
    },
    "productivity": {
      "summary": "Android 16 with 4-6GB RAM on a large 6.78-inch screen.",
      "chain": {
        "spec": "Android 16, 4GB base RAM with extended RAM, 6.78-inch HD+",
        "hardware": "Entry-level chip",
        "capability": "Everyday apps and multitasking",
        "benefit": "Room for apps, photos and files",
        "bestFor": "Students and budget users"
      },
      "scenarios": [
        "Schoolwork and social media",
        "Reading on a large screen"
      ],
      "limitations": "720p screen and modest chip limit heavy multitasking; no update promise found."
    },
    "battery": {
      "summary": "A 6,500mAh battery with 45W wired charging.",
      "chain": {
        "spec": "6,500mAh, 45W wired",
        "hardware": "Large cell with a 45W charger",
        "capability": "A full day or more for most users",
        "benefit": "Fewer charging stops",
        "bestFor": "People who want long battery life on a budget"
      },
      "scenarios": [
        "All-day use",
        "Quick top-ups at 45W"
      ],
      "limitations": "Battery life is not tested by GSMArena; no wireless charging is listed."
    }
  },
  "strengths": [
    "Large 6,500mAh battery with 45W charging.",
    "5G with a Dimensity 6400 5G+ chip.",
    "120Hz display and IP64 resistance.",
    "NFC and FM radio per Tecno; a 3.5mm headphone jack per Beebom.",
    "Android 16 at a budget price."
  ],
  "weaknesses": [
    "720p HD+ LCD, not sharp.",
    "Single rear camera.",
    "No weight, video modes or update promise published by Tecno.",
    "No independent tests found."
  ],
  "verdict": {
    "headline": "A budget 5G phone with a big 6,500mAh battery and 45W charging, held back by a 720p LCD and a single camera.",
    "bestFor": [
      "Battery-first buyers",
      "Students",
      "Budget 5G buyers"
    ],
    "avoidIf": [
      "You want a sharp AMOLED screen",
      "You play heavy games"
    ],
    "reasonToBuy": "6,500mAh, 45W charging, 120Hz and NFC at a budget price.",
    "reasonNotTo": "A 720p screen, one camera and no confirmed update promise.",
    "overlookedAdvantage": "45W charging is much faster than the 18W on the 4G Spark 50.",
    "overlookedWeakness": "Tecno publishes neither a weight nor video modes."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#23262b",
    "back": "#3a4a5c",
    "backAccent": "#5d7891",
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
