import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "honor-x9e-pro",
    "brand": "Honor",
    "model": "Honor X9e Pro",
    "announced": "2026-09-24",
    "released": "2026-10-09",
    "releaseSourceId": "gadgetmtech-first-day",
    "displaySize": "6.8 inches",
    "weight": "203 g"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "No US launch found. Honor's Saudi store lists it from SAR 1,799 (29 December 2026). Basis converts only launch prices stated in an official announcement, not store prices, so the price is not converted and Value stays pending.",
    "sourceId": "honor-sa-buy"
  },
  "regional": {
    "us": {
      "sim": "Basis found no US listing from Honor.",
      "bands": "Not confirmed by Basis sources.",
      "charging": "Basis found no US listing from Honor.",
      "availability": "Basis found no official US listing."
    },
    "europe": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Not confirmed by Basis sources — check local listing.",
      "availability": "Not confirmed by Basis sources — check local listing."
    },
    "middleEast": {
      "sim": "Honor Egypt and Saudi Arabia list two Nano-SIM slots.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Honor Egypt and Saudi Arabia list an 11,000mAh battery and 80W wired charging; no wireless charging listed.",
      "availability": "Listed on Honor Egypt (8GB/256GB) and sold on Honor's Saudi store (8GB/256GB and 12GB/256GB)."
    },
    "asia": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Honor Malaysia lists an 11,000mAh battery and 80W wired charging.",
      "availability": "First sale in Malaysia on 9 October 2026, from RM1,899 (TechNave)."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.8-inch AMOLED, 2788 x 1280, up to 120Hz",
      "sourceId": "honor-sa-product"
    },
    {
      "group": "Design",
      "label": "Dimensions and weight",
      "value": "162.2 x 77 x 8.08 mm, about 203 g",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP66, IP68, IP69 and IP69K",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Performance",
      "label": "Chip",
      "value": "Snapdragon 6 Gen 5 (Adreno 812 GPU)",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Performance",
      "label": "Memory and storage",
      "value": "8GB + 256GB or 12GB + 256GB (Saudi Arabia); 8GB + 256GB (Egypt)",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "108MP main ƒ/1.75 OIS, 5MP ultra-wide ƒ/2.2",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Camera",
      "label": "Front",
      "value": "16MP ƒ/2.45",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Video",
      "label": "Rear video",
      "value": "Up to 4K (3840 x 2160)",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Battery",
      "label": "Capacity",
      "value": "11,000mAh typical",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Battery",
      "label": "Charging",
      "value": "80W wired; no wireless charging listed",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Connectivity",
      "label": "SIM",
      "value": "Two Nano-SIM slots",
      "sourceId": "honor-sa-spec"
    },
    {
      "group": "Software",
      "label": "Software",
      "value": "MagicOS 10 based on Android 16",
      "sourceId": "honor-sa-spec"
    }
  ],
  "sources": [
    {
      "id": "honor-sa-spec",
      "name": "HONOR Saudi Arabia — HONOR X9e Pro specs",
      "publisher": "Honor",
      "url": "https://www.honor.com/sa-en/phones/honor-x9e-pro/spec/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Lists 162.2 x 77 x 8.08 mm, 203 g, 6.8-inch AMOLED 2788 x 1280, Snapdragon 6 Gen 5, 8GB+256GB and 12GB+256GB, 108MP main, 5MP wide, 15X digital zoom, 4K video, 11,000mAh typical, 80W wired, IP66/IP68/IP69/IP69K, two Nano SIM lines."
    },
    {
      "id": "honor-sa-product",
      "name": "HONOR Saudi Arabia — HONOR X9e Pro overview",
      "publisher": "Honor",
      "url": "https://www.honor.com/sa-en/phones/honor-x9e-pro/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Lists a 1/1.67-inch image sensor, a maximum refresh rate of 120Hz and 10,000 nits peak brightness."
    },
    {
      "id": "honor-sa-buy",
      "name": "HONOR Saudi Arabia — Buy HONOR X9e Pro",
      "publisher": "Honor",
      "url": "https://www.honor.com/sa-en/phones/honor-x9e-pro/buy/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Read on 29 December 2026: offers at SAR 1,799 and SAR 2,199, in stock."
    },
    {
      "id": "honor-eg-spec",
      "name": "HONOR Egypt — HONOR X9e Pro specs (Arabic)",
      "publisher": "Honor",
      "url": "https://www.honor.com/eg/phones/honor-x9e-pro/spec/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Lists 8GB+256GB, 11,000mAh typical, 80W wired and two Nano SIM lines."
    },
    {
      "id": "honor-my-spec",
      "name": "HONOR Malaysia — HONOR X9e Pro specs",
      "publisher": "Honor",
      "url": "https://www.honor.com/my/phones/honor-x9e-pro/spec/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Lists 11,000mAh typical and 80W wired."
    },
    {
      "id": "technave-launch",
      "name": "TechNave — HONOR X9e Pro Malaysia release",
      "publisher": "TechNave",
      "url": "https://technave.com/gadget/HONOR-X9e-Pro-Malaysia-release-11-000mAh-battery-IP69K-rating-and-more-from-RM1-899-47530.html",
      "accessed": "2026-12",
      "status": "verified",
      "note": "24 September 2026: Malaysian release from RM1,899, pre-orders until 8 October 2026."
    },
    {
      "id": "gadgetmtech-first-day",
      "name": "GadgetMTech — HONOR X9e Pro sells over 10,000 units on first day in Malaysia",
      "publisher": "GadgetMTech",
      "url": "https://gadgetmtech.com/honor-x9e-pro-sells-over-10000-units-on-first-day-in-malaysia/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "12 October 2026: reports the first day of sales in Malaysia on Friday, 9 October 2026."
    }
  ],
  "factors": {
    "main-sensor-size": {
      "value": "1/1.67-inch type",
      "measure": 0.599,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-product",
      "date": "2026-12-29"
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "Honor's spec sheet lists only a 108MP main and a 5MP wide rear camera, with 15x digital zoom."
    },
    "ultrawide-resolution": {
      "value": "5 MP",
      "measure": 5,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29"
    },
    "independent-camera-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "DXOMARK's smartphone list, read on 2026-12-29, has no X9e Pro."
    },
    "max-4k-framerate": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Honor's spec sheet lists 4K video but no frame rate."
    },
    "pro-video-formats": {
      "value": "No log or RAW video listed",
      "measure": "none",
      "evidence": "Confirmed absent",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "Honor's Saudi spec sheet was read on 2026-12-29: its capture modes and video sections list no log or RAW video."
    },
    "independent-video-score": {
      "value": "Not tested",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "DXOMARK's smartphone list, read on 2026-12-29, has no X9e Pro."
    },
    "display-refresh-rate": {
      "value": "120 Hz",
      "measure": 120,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-product",
      "date": "2026-12-29"
    },
    "cooling-design": {
      "value": "Not stated by Honor",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Honor's Saudi spec and overview pages, read on 2026-12-29, make no vapor-chamber or graphite claim."
    },
    "gpu-benchmark": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No result yet from a test lab Basis scores from. A figure from another site is shown as not verified."
    },
    "sustained-performance": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No Wild Life Extreme stress test found from a lab Basis scores from."
    },
    "display-size": {
      "value": "6.8 inches",
      "measure": 6.8,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29"
    },
    "ram": {
      "value": "8 GB (base model)",
      "measure": 8,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "A 12GB version is also listed in Saudi Arabia. Honor adds virtual memory in some markets; it is not counted."
    },
    "base-storage": {
      "value": "256 GB",
      "measure": 256,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29"
    },
    "software-support-years": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Basis found no written update promise for this model on the Honor pages it read on 2026-12-29."
    },
    "cpu-benchmark": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No result yet from a test lab Basis scores from. A figure from another site is shown as not verified."
    },
    "battery-capacity": {
      "value": "11,000 mAh",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Honor's Egypt, Saudi Arabia and Malaysia pages all list 11,000mAh (typical). Held back: it is above the 10,000mAh top of Basis's scale, so it is shown but not scored yet."
    },
    "wired-charging": {
      "value": "80 W",
      "measure": 80,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29"
    },
    "wireless-charging": {
      "value": "No wireless charging listed",
      "measure": 0,
      "evidence": "Confirmed absent",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "Honor's Saudi spec sheet was read on 2026-12-29: its battery and charging section lists only 80W wired charging."
    },
    "independent-endurance": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Basis could not open a battery test that uses the scale it scores."
    },
    "esim-support": {
      "value": "Physical SIM only",
      "measure": "physical-only",
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "Honor's Egypt and Saudi Arabia spec sheets list two Nano-SIM slots and no eSIM."
    },
    "satellite-messaging": {
      "value": "Not listed",
      "measure": "none",
      "evidence": "Confirmed absent",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29",
      "note": "Honor's Saudi spec sheet was read on 2026-12-29: its cellular network, SIM and connectivity sections list no satellite feature."
    },
    "ip-rating": {
      "value": "IP66, IP68, IP69 and IP69K",
      "measure": "ip69",
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "honor-sa-spec",
      "date": "2026-12-29"
    },
    "display-peak-brightness": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Honor lists 10,000 nits peak. Figures of 4,500 nits or more are not comparable with other phones' figures, so this stays pending. The spec sheet also gives 2,000 nits in high-brightness mode."
    },
    "launch-price-usd": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No US launch. Honor's Saudi store lists it from SAR 1,799. Not converted: Basis uses only launch prices stated in an official announcement, not store prices."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A 108MP main camera with stabilisation, but a basic 5MP ultra-wide and no zoom lens.",
      "chain": {
        "spec": "108MP 1/1.67\" main with OIS, 5MP ultra-wide",
        "hardware": "A mid-size stabilised main sensor",
        "capability": "Everyday photos at 1x",
        "benefit": "Simple point-and-shoot use",
        "bestFor": "People who mostly shoot with the main camera"
      },
      "scenarios": [
        "Family and daytime photos",
        "Photos for social media"
      ],
      "limitations": "No zoom lens, a very modest ultra-wide camera and no independent camera score."
    },
    "video": {
      "summary": "It records 4K video, but Honor does not state the frame rate.",
      "chain": {
        "spec": "4K video, OIS on the main camera",
        "hardware": "A stabilised main camera",
        "capability": "Everyday 4K clips",
        "benefit": "Shareable clips without a flagship price",
        "bestFor": "Casual videos"
      },
      "scenarios": [
        "Travel clips",
        "Social video"
      ],
      "limitations": "No log or RAW video listed, and the 4K frame rate is not stated."
    },
    "gaming": {
      "summary": "A mid-range chip with a 120Hz screen. No speed test Basis scores yet.",
      "chain": {
        "spec": "Snapdragon 6 Gen 5, 120Hz AMOLED",
        "hardware": "Adreno 812 graphics",
        "capability": "Aimed at lighter games",
        "benefit": "Long play time from a large battery",
        "bestFor": "Casual gamers"
      },
      "scenarios": [
        "Casual games",
        "High-refresh scrolling"
      ],
      "limitations": "A mid-range chip, not made for the heaviest games at high settings."
    },
    "productivity": {
      "summary": "A large screen and 256GB of storage, but 8GB of memory and no written update promise found.",
      "chain": {
        "spec": "6.8-inch 120Hz, 8GB RAM, 256GB",
        "hardware": "A mid-range chip",
        "capability": "Everyday apps on a large screen",
        "benefit": "Comfortable reading and messaging",
        "bestFor": "Everyday users"
      },
      "scenarios": [
        "Social media and streaming",
        "Everyday apps"
      ],
      "limitations": "Basis found no written promise of how many years of updates it gets."
    },
    "battery": {
      "summary": "An 11,000mAh battery with 80W wired charging, but no wireless charging.",
      "chain": {
        "spec": "11,000mAh, 80W wired",
        "hardware": "A very large battery in an 8.08 mm body",
        "capability": "Large capacity with fast cable charging",
        "benefit": "Fewer stops at the charger",
        "bestFor": "Heavy users and travellers"
      },
      "scenarios": [
        "Long days away from a charger",
        "Travel and outdoor work"
      ],
      "limitations": "No wireless charging, and the battery life test Basis scores is still pending."
    }
  },
  "strengths": [
    "A very large 11,000mAh battery with 80W wired charging.",
    "IP66, IP68, IP69 and IP69K protection.",
    "A large 6.8-inch 120Hz AMOLED screen.",
    "256GB of storage in the base model."
  ],
  "weaknesses": [
    "No zoom lens and only a 5MP ultra-wide camera.",
    "No wireless charging.",
    "No written update promise found.",
    "No eSIM listed in Egypt or Saudi Arabia."
  ],
  "verdict": {
    "headline": "A tough mid-range phone built around an 11,000mAh battery, sold in Saudi Arabia and listed in Egypt.",
    "bestFor": [
      "People who want the largest battery they can get",
      "Outdoor work and travel"
    ],
    "avoidIf": [
      "You care most about photos or zoom",
      "You play demanding games"
    ],
    "reasonToBuy": "An 11,000mAh battery, 80W charging and strong water protection in one mid-range phone.",
    "reasonNotTo": "The cameras are basic beyond the main one, and Basis found no written update promise.",
    "overlookedAdvantage": "It is only 8.08 mm thick despite the 11,000mAh battery.",
    "overlookedWeakness": "The base model has 8GB of real memory; larger figures in some adverts include virtual memory."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#7C8288",
    "back": "#A3A8AD",
    "backAccent": "#8A9096",
    "camera": "generic",
    "lenses": 2,
    "dims": {
      "h": 162.2,
      "w": 77,
      "d": 8.08
    },
    "screen": [
      "#14161C",
      "#4A5A6E",
      "#D0D8E2"
    ],
    "verified": {
      "lenses": {
        "url": "https://www.honor.com/sa-en/phones/honor-x9e-pro/spec/",
        "checked": "2026-12-29"
      },
      "dims": {
        "url": "https://www.honor.com/sa-en/phones/honor-x9e-pro/spec/",
        "checked": "2026-12-29"
      },
      "colour": null,
      "layout": null
    },
    "note": "Lens count (two rear cameras) and dimensions come from HONOR Saudi Arabia's X9e Pro spec sheet (read 2026-12-29). The camera layout, colour, front cutout and body were not visually checked, so they are drawn neutral."
  }
};

export default phone;
