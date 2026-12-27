import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  "identity": {
    "slug": "galaxy-a17-4g",
    "brand": "Samsung",
    "model": "Galaxy A17 4G",
    "announced": "2025-09-18",
    "released": "2025-09-18",
    "releaseSourceId": "gsmarena-specs",
    "displaySize": "6.7 inches",
    "weight": "190 g"
  },
  "pricing": {
    "launchPriceUSD": null,
    "display": "Price varies by market",
    "note": "Basis found no official US launch price for the Galaxy A17 4G. Samsung Saudi Arabia and Samsung Egypt list it (checked December 2026).",
    "sourceId": "samsung-sa"
  },
  "regional": {
    "us": {
      "sim": "Basis found no US listing for the Galaxy A17 4G.",
      "bands": "4G only.",
      "charging": "Basis found no US listing for the Galaxy A17 4G.",
      "availability": "Basis found no official US listing."
    },
    "europe": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Not confirmed by Basis sources — check local listing.",
      "availability": "Not confirmed by Basis sources — check local listing."
    },
    "middleEast": {
      "sim": "Samsung Saudi Arabia lists \"SIM 1 + Hybrid (SIM or MicroSD)\"; no eSIM.",
      "bands": "4G only (no 5G).",
      "charging": "Not confirmed by Basis sources — check local listing.",
      "availability": "Listed on Samsung Saudi Arabia (model SM-A175F) and Samsung Egypt."
    },
    "asia": {
      "sim": "Not confirmed by Basis sources — check local listing.",
      "bands": "Not confirmed by Basis sources — check local listing.",
      "charging": "Not confirmed by Basis sources — check local listing.",
      "availability": "Check the local Samsung site."
    }
  },
  "specs": [
    {
      "group": "Display",
      "label": "Size and type",
      "value": "6.7-inch FHD+ (1080 x 2340) Super AMOLED",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Display",
      "label": "Refresh rate",
      "value": "90Hz",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Design",
      "label": "Dimensions and weight",
      "value": "164.4 x 77.9 x 7.5 mm, 190 g",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Design",
      "label": "Water and dust",
      "value": "IP54",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Performance",
      "label": "Chip",
      "value": "Octa-core, 2.2GHz and 2GHz",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Performance",
      "label": "Memory and storage",
      "value": "4GB RAM, 128GB (version listed in Saudi Arabia); microSD up to 2TB (hybrid slot)",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Camera",
      "label": "Rear",
      "value": "50MP ƒ/1.8 main, 5MP ƒ/2.2 ultra-wide, 2MP",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Video",
      "label": "Rear video",
      "value": "FHD (1920 x 1080) at 30fps; slow motion 120fps at HD",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Battery",
      "label": "Capacity",
      "value": "5,000mAh typical",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Connectivity",
      "label": "SIM",
      "value": "Nano-SIM + hybrid slot (SIM or microSD); no eSIM; 4G only",
      "sourceId": "samsung-sa"
    },
    {
      "group": "Software",
      "label": "Updates",
      "value": "6 OS upgrades and 6 years of security updates",
      "sourceId": "samsung-sa"
    }
  ],
  "sources": [
    {
      "id": "samsung-sa",
      "name": "Samsung Saudi Arabia — Galaxy A17 4G product page",
      "publisher": "Samsung",
      "url": "https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmea/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Spec table (SM-A175F), IP54 and the update promise: \"Galaxy A17 4G will be supported with six generations of OS upgrades and six years of security updates from the first global launch date.\""
    },
    {
      "id": "samsung-eg",
      "name": "Samsung Egypt — Galaxy A17 4G product page",
      "publisher": "Samsung",
      "url": "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a17-light-blue-256gb-sm-a175flbomea/",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Confirms the phone is sold by Samsung Egypt."
    },
    {
      "id": "gsmarena-specs",
      "name": "GSMArena — Samsung Galaxy A17 4G full specifications",
      "publisher": "GSMArena",
      "url": "https://www.gsmarena.com/samsung_galaxy_a17-14157.php",
      "accessed": "2026-12",
      "status": "verified",
      "note": "Used only for the announcement and release date (2025-09-18). Its spec-database figures (chip name, 25W charging) are not scored. No GSMArena review or Active Use Score yet."
    },
    {
      id: "notebookcheck-review",
      name: "Notebookcheck — Samsung Galaxy A17 4G review",
      publisher: "Notebookcheck",
      url: "https://www.notebookcheck.net/Samsung-Galaxy-A17-4G-smartphone-test-Unusually-well-equipped-budget-phone.1146414.0.html",
      accessed: "2026-12",
      status: "verified",
      note: "Geekbench 6.7, 3DMark Wild Life Extreme and stress-test results.",
    },
    {
      id: "samsung-uk-charger-table",
      name: "Samsung UK — Which type of charger does my Galaxy device accept?",
      publisher: "Samsung",
      url: "https://www.samsung.com/uk/support/mobile-devices/which-type-of-charger-does-my-galaxy-device-accept/",
      accessed: "2026-12",
      status: "verified",
      note: "Table of wired and wireless charging types by model.",
    }
  ],
  "factors": {
    "ip-rating": {
      "value": "IP54",
      "measure": "ip54",
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2026-12"
    },
    "display-peak-brightness": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Samsung's Saudi page gives no brightness figure."
    },
    "main-sensor-size": {
      "value": "Not published by Samsung",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Samsung lists 50MP ƒ/1.8 but not the sensor size."
    },
    "telephoto-optical-zoom": {
      "value": "No telephoto camera",
      "measure": 1,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09"
    },
    "ultrawide-resolution": {
      "value": "5 MP",
      "measure": 5,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09",
      "note": "Rear cameras 50MP + 5MP + 2MP."
    },
    "independent-camera-score": {
      "value": "Not tested yet",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent camera score (e.g. DXOMARK) has been published for this model."
    },
    "max-4k-framerate": {
      "value": "No 4K recording",
      "measure": 0,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09",
      "note": "Samsung's spec table lists FHD (1920 x 1080) at 30fps as the top video resolution."
    },
    "pro-video-formats": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Samsung's Saudi spec table lists the video recording options but Basis could not confirm a full official spec sheet's video section, so log/RAW absence is unscored."
    },
    "independent-video-score": {
      "value": "Not tested yet",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "No independent video score (e.g. DXOMARK) has been published for this model."
    },
    "display-refresh-rate": {
      "value": "90 Hz",
      "measure": 90,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09"
    },
    "cooling-design": {
      "value": "Not stated by Samsung",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Samsung's Saudi page does not describe a cooling system."
    },
    "gpu-benchmark": {
      value: "3DMark Wild Life Extreme: 329 points",
      measure: 329,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "notebookcheck-review",
      date: "2026-12-27",
      note: "Read from Notebookcheck's 3DMark Wild Life Extreme chart.",
    },
    "sustained-performance": {
      value: "98% GPU stress-test stability",
      measure: 98,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "notebookcheck-review",
      date: "2026-12-27",
      note: "3DMark Wild Life Extreme Stress Test stability published by Notebookcheck.",
    },
    "display-size": {
      "value": "6.7 inches",
      "measure": 6.7,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09"
    },
    "ram": {
      "value": "4 GB",
      "measure": 4,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09"
    },
    "base-storage": {
      "value": "128 GB",
      "measure": 128,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09",
      "note": "Version listed by Samsung Saudi Arabia."
    },
    "software-support-years": {
      "value": "6 OS upgrades and 6 years of security updates",
      "measure": 6,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09",
      "note": "Counted from the first global launch date (September 2025)."
    },
    "cpu-benchmark": {
      value: "Geekbench 6 multi-core: 1,966 points",
      measure: 1966,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "notebookcheck-review",
      date: "2026-12-27",
      note: "Read from Notebookcheck's Geekbench 6.7 multi-core chart.",
    },
    "battery-capacity": {
      "value": "5,000 mAh (typical)",
      "measure": 5000,
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09"
    },
    "wired-charging": {
      value: "25 W",
      measure: 25,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "samsung-uk-charger-table",
      date: "2026-12-27",
      note: "Samsung UK's charger table marks the A17 for Super Fast Charging (25W) and not for 45W or 60W.",
    },
    "wireless-charging": {
      value: "None",
      measure: 0,
      evidence: "Confirmed absent",
      reportedBy: "manufacturer",
      sourceId: "samsung-uk-charger-table",
      date: "2026-12-27",
      note: "Samsung UK's charger table has wireless charging columns and marks the A17 as not supporting them; read 2026-12-27.",
    },
    "independent-endurance": {
      "value": "Not tested yet",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "GSMArena has not published an Active Use Score for this phone yet."
    },
    "esim-support": {
      "value": "Physical SIM only",
      "measure": "physical-only",
      "evidence": "Official specification",
      "reportedBy": "manufacturer",
      "sourceId": "samsung-sa",
      "date": "2025-09",
      "note": "SIM slot type \"SIM 1 + Hybrid (SIM or MicroSD)\"."
    },
    "satellite-messaging": {
      "value": "Data pending",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Samsung's Saudi page lists no satellite feature and the phone is 4G only, but Basis could not confirm a full official spec sheet, so this stays unscored."
    },
    "launch-price-usd": {
      "value": "No US launch price",
      "measure": null,
      "evidence": "Data pending",
      "reportedBy": "none",
      "sourceId": null,
      "date": null,
      "note": "Basis found no official US listing for the Galaxy A17 4G."
    }
  },
  "useCases": {
    "photography": {
      "summary": "A basic 50MP main camera with a 5MP ultra-wide.",
      "chain": {
        "spec": "50MP ƒ/1.8 main, 5MP ultra-wide, 2MP",
        "hardware": "Main plus ultra-wide cameras",
        "capability": "Everyday daylight photos",
        "benefit": "Simple photos of family and places",
        "bestFor": "Casual snapshots"
      },
      "scenarios": [
        "Daylight photos of family",
        "Documents and receipts"
      ],
      "limitations": "No telephoto and no independent camera test yet."
    },
    "video": {
      "summary": "1080p at 30fps only — no 4K.",
      "chain": {
        "spec": "FHD at 30fps",
        "hardware": "Main camera",
        "capability": "Basic Full HD clips",
        "benefit": "Fine for messaging apps",
        "bestFor": "Occasional short clips"
      },
      "scenarios": [
        "Short clips for messaging",
        "Video calls"
      ],
      "limitations": "No 4K recording (rates 0)."
    },
    "gaming": {
      "summary": "An entry-level chip for light games: 329 points in Wild Life Extreme.",
      "chain": {
        "spec": "Octa-core chip, 90Hz",
        "hardware": "Entry-level octa-core chip",
        "capability": "Simple 2D games",
        "benefit": "Casual play",
        "bestFor": "Very light gaming"
      },
      "scenarios": [
        "Puzzle and card games",
        "Simple 2D games"
      ],
      "limitations": "329 points in Wild Life Extreme (Notebookcheck) is too slow for demanding 3D games."
    },
    "productivity": {
      "summary": "Six years of updates and an AMOLED screen on a budget, with 4GB of RAM.",
      "chain": {
        "spec": "6.7-inch, 4GB RAM, 128GB + microSD, 6 years of updates",
        "hardware": "Entry-level octa-core chip",
        "capability": "Calls, messaging and browsing",
        "benefit": "A cheap phone that stays supported for years",
        "bestFor": "First phones and light users"
      },
      "scenarios": [
        "Messaging and calls",
        "A long-supported phone for a parent or child"
      ],
      "limitations": "4GB of RAM limits multitasking."
    },
    "battery": {
      "summary": "A 5,000mAh battery, but no independent endurance test yet.",
      "chain": {
        "spec": "5,000mAh",
        "hardware": "Octa-core chip",
        "capability": "Likely a full day for light users (not yet measured)",
        "benefit": "Fewer charges for light users",
        "bestFor": "People who charge overnight"
      },
      "scenarios": [
        "A normal day of calls and messaging",
        "Overnight charging"
      ],
      "limitations": "No GSMArena Active Use Score yet, 25W wired charging, and no wireless charging."
    }
  },
  "strengths": [
    "Six OS upgrades and six years of security updates — rare at this price.",
    "IP54 dust and water protection.",
    "5,000mAh battery.",
    "microSD up to 2TB (shares the second SIM slot).",
    "6.7-inch FHD+ Super AMOLED screen at 90Hz."
  ],
  "weaknesses": [
    "No independent camera score or GSMArena battery score yet.",
    "No 4K video and no telephoto.",
    "4G only, no eSIM.",
    "Only 4GB of RAM in the version Samsung Saudi Arabia lists.",
    "No wireless charging."
  ],
  "verdict": {
    "headline": "A basic budget Samsung whose standout is six years of updates.",
    "bestFor": [
      "First phones and light users",
      "People who keep a phone for years",
      "Calls and messaging on a budget"
    ],
    "avoidIf": [
      "You want 5G or eSIM",
      "You play 3D games",
      "You record a lot of video"
    ],
    "reasonToBuy": "Six years of updates from Samsung at an entry-level price.",
    "reasonNotTo": "The Galaxy A17 5G adds 5G with the same six-year promise.",
    "overlookedAdvantage": "Its six-year update promise outlasts many pricier phones from other brands.",
    "overlookedWeakness": "Without independent tests, Basis can't yet say how fast it feels or how long the battery lasts."
  },
  "analysisUpdated": "2026-12",
  "illustration": {
    "frame": "#9AA0A8",
    "back": "#B4B9C0",
    "backAccent": "#9EA3AB",
    "camera": "generic",
    "screen": [
      "#10131A",
      "#3C4654",
      "#CBD3DD"
    ],
    "lenses": 3,
    "dims": {
      "h": 164.4,
      "w": 77.9,
      "d": 7.5
    },
    "verified": {
      "lenses": {
        "url": "https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmea/",
        "checked": "2026-12"
      },
      "dims": {
        "url": "https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a17-black-128gb-sm-a175fzknmea/",
        "checked": "2026-12"
      },
      "colour": null,
      "layout": null
    },
    "note": "Lens count (50MP + 5MP + 2MP) and dimensions come from Samsung Saudi Arabia's spec table. The camera layout, front camera, body shape and colour were not checked, so the drawing uses the neutral generic layout and neutral colours."
  }
};

export default phone;
