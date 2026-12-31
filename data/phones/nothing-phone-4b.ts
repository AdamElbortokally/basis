import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  identity: {
    slug: "nothing-phone-4b",
    brand: "Nothing",
    model: "Phone (4b)",
    announced: "2026-07-07",
    released: "2026-07-17",
    releaseSourceId: "nothing-community-launch",
    displaySize: "6.77 inches",
    weight: "210 g",
  },
  pricing: {
    launchPriceUSD: 334,
    display: "About $334 (8GB / 128GB) — converted from £299, the official UK launch price, without the 20% UK tax",
    note: "No US launch. Nothing's launch post of 7 July 2026 lists £299, €329 and ₹29,999 for 8GB + 128GB. The UK price is converted at 0.74706 GBP per US dollar (European Central Bank reference rates, 2026-07-07). UK prices include 20% VAT and US launch prices exclude sales tax, so Basis takes the VAT out before converting (£299 becomes £249.17; rate from gov.uk).",
    sourceId: "nothing-community-launch",
    converted: { amount: 299, currency: "GBP", perUSD: 0.74706, asOf: "2026-07-07", tax: { rate: 20, url: "https://www.gov.uk/vat-rates", checked: "2026-12-31" } },
  },
  regional: {
    us: {
      sim: "Not sold in the US.",
      bands: "Not sold in the US.",
      charging: "Not sold in the US.",
      availability: "Nothing's launch post gives no US price or sale date."
    },
    europe: {
      sim: "Dual nano-SIM, no eSIM (Nothing spec sheet).",
      bands: "Not confirmed by Basis sources — check the local Nothing store.",
      charging: "33W wired; Notebookcheck measured 80 minutes for a full charge.",
      availability: "£299 in the UK and €329 in Europe at launch (Nothing)."
    },
    middleEast: {
      sim: "Dual nano-SIM; eSIM is in the Japanese model only (Nothing Saudi Arabia spec sheet).",
      bands: "5G NR n1/n2/n3/n5/n7/n8/n20/n28/n38/n40/n41/n66/n71/n77/n78 (Nothing Saudi Arabia spec sheet).",
      charging: "33W wired; a USB-C cable is in the box and no charger is listed.",
      availability: "Nothing's official Saudi site has a page for it, without a price. Basis found no official Saudi launch price."
    },
    asia: {
      sim: "The Japanese model supports eSIM (Nothing spec sheet).",
      bands: "The Indian model has fewer bands and no NFC (Nothing spec sheet).",
      charging: "India models have a larger 6,000mAh battery (Nothing spec sheet).",
      availability: "₹29,999 in India at launch (Nothing)."
    }
  },
  specs: [
    { group: "Display", label: "Size and type", value: "6.77-inch Super AMOLED, 1080 x 2344 (381 PPI), 8-bit", sourceId: "nothing-intl-product" },
    { group: "Display", label: "Refresh rate", value: "Adaptive up to 120Hz; 480Hz PWM", sourceId: "nothing-intl-product" },
    { group: "Display", label: "Brightness", value: "600 nits typical, 1200 nits outdoor, 2000 nits peak", sourceId: "nothing-intl-product" },
    { group: "Display", label: "Measured brightness (Notebookcheck)", value: "1,160 nits max", sourceId: "notebookcheck-review" },
    { group: "Design", label: "Dimensions and weight", value: "164.4 x 78.2 x 8.6 mm, 210 g", sourceId: "nothing-intl-product" },
    { group: "Design", label: "Build", value: "Plastic body with a clear camera panel, Dragontrail Pro front glass", sourceId: "nothing-intl-product" },
    { group: "Design", label: "Water and dust", value: "IP64 (tested to 25 cm for 20 minutes)", sourceId: "nothing-intl-product" },
    { group: "Performance", label: "Chip", value: "Snapdragon 6 Gen 4 (4 nm), Adreno 810 GPU", sourceId: "nothing-intl-product" },
    { group: "Performance", label: "Memory and storage", value: "8GB + 128GB (8GB + 256GB in India only); LPDDR4x, UFS 2.2", sourceId: "nothing-intl-product" },
    { group: "Camera", label: "Main", value: "50 MP, ƒ/1.8, 1/2.76\", OIS", sourceId: "nothing-intl-product" },
    { group: "Camera", label: "Ultra-wide", value: "ƒ/2.2, 1/4\", 119.5° (resolution not listed by Nothing)", sourceId: "nothing-intl-product" },
    { group: "Video", label: "Rear video", value: "4K at 30fps; 1080p at 30/60fps; 1080p slo-mo at 120fps", sourceId: "nothing-intl-product" },
    { group: "Battery", label: "Capacity and charging", value: "5,200mAh (6,000mAh India only); 33W wired; 7.5W reverse wired", sourceId: "nothing-intl-product" },
    { group: "Software", label: "Updates", value: "Android 16; 3 years of OS updates and 6 years of security updates", sourceId: "nothing-intl-product" },
  ],
  sources: [
    {
      id: "nothing-intl-product",
      name: "Nothing International — Phone (4b) product page and spec sheet",
      publisher: "Nothing",
      url: "https://intl.nothing.tech/products/phone-4b",
      accessed: "2026-12",
      status: "verified",
      note: "The full spec sheet is embedded in the product page. Its Blue back picture was used only for the drawing's layout."
    },
    {
      id: "nothing-sa-product",
      name: "Nothing Saudi Arabia — Phone (4b) product page and spec sheet",
      publisher: "Nothing",
      url: "https://sa.nothing.tech/products/phone-4b",
      accessed: "2026-12",
      status: "verified",
      note: "Arabic spec sheet with the same figures."
    },
    {
      id: "nothing-community-launch",
      name: "Nothing Community — Phone (4b) Out Now (official launch post)",
      publisher: "Nothing",
      url: "https://nothing.community/d/59495-phone-4b-out-now",
      accessed: "2026-12",
      status: "verified",
      note: "Dated 7 July 2026; gives the prices, the first sale days and the vapour chamber."
    },
    {
      id: "notebookcheck-review",
      name: "Notebookcheck — Nothing Phone (4b) review",
      publisher: "Notebookcheck",
      url: "https://www.notebookcheck.net/Nice-affordable-but-holding-back-Nothing-Phone-4b-review.1400098.0.html",
      accessed: "2026-12",
      status: "verified",
      note: "Dated 15 September 2026; tested an 8GB + 128GB unit."
    }
  ],
  factors: {
    "main-sensor-size": {
      value: "1/2.76-inch type (50 MP)",
      measure: 0.362,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "telephoto-optical-zoom": {
      value: "No telephoto camera",
      measure: 1,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Nothing lists a main and an ultra-wide camera only. Notebookcheck says zoom is digital only.",
    },
    "ultrawide-resolution": {
      value: "Not listed by Nothing",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "Nothing lists the ultra-wide's aperture, sensor (1/4\") and field of view but not its resolution.",
    },
    "independent-camera-score": {
      value: "Not tested",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "No DXOMARK camera test found.",
    },
    "max-4k-framerate": {
      value: "4K at 30 fps",
      measure: 30,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "pro-video-formats": {
      value: "No log or RAW video listed",
      measure: "none",
      evidence: "Confirmed absent",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Nothing's spec sheet has video recording and video format sections; recording is MP4, and DNG is listed for photos only.",
    },
    "independent-video-score": {
      value: "Not tested",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "No DXOMARK test found.",
    },
    "display-refresh-rate": {
      value: "120 Hz",
      measure: 120,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "cooling-design": {
      value: "Vapour chamber",
      measure: "vapor-chamber",
      evidence: "Manufacturer claim",
      reportedBy: "manufacturer",
      sourceId: "nothing-community-launch",
      date: "2026-12-30",
      note: "Nothing's launch post says \"A 4400 mm² vapour chamber\".",
    },
    "gpu-benchmark": {
      value: "3DMark Wild Life Extreme: 960 points",
      measure: 960,
      evidence: "Independent measurement",
      reportedBy: "independent",
      sourceId: "notebookcheck-review",
      date: "2026-09-15",
      note: "The Unlimited version of the test gave 957.",
    },
    "sustained-performance": {
      value: "Not tested in the version Basis scores",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "Notebookcheck gives 99.8% for the standard Wild Life stress test, not the Extreme one Basis scores.",
    },
    "display-size": {
      value: "6.77 inches",
      measure: 6.77,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    ram: {
      value: "8 GB",
      measure: 8,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "base-storage": {
      value: "128 GB",
      measure: 128,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "software-support-years": {
      value: "3 years of OS updates (6 years of security updates)",
      measure: 3,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Basis scores the period covered by both OS and security updates (3 years). Security patches continue for 6 years.",
    },
    "cpu-benchmark": {
      value: "Not tested in the version Basis scores",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "Notebookcheck used Geekbench 7 (3,163 points multi-core). Basis scores Geekbench 6, and the two can't be compared.",
    },
    "display-peak-brightness": {
      value: "2,000 nits",
      measure: 2000,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Notebookcheck measured at most 1,160 nits and says the phone did not reach the advertised peak.",
    },
    "ip-rating": {
      value: "IP64",
      measure: "ip64",
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "battery-capacity": {
      value: "5,200 mAh",
      measure: 5200,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Lower figure scored. India-only models have 6,000 mAh.",
      variants: [{ label: "India only", value: "6,000 mAh", sourceId: "nothing-intl-product" }],
    },
    "wired-charging": {
      value: "33 W",
      measure: 33,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
    },
    "wireless-charging": {
      value: "Not listed by Nothing",
      measure: 0,
      evidence: "Confirmed absent",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Nothing's spec sheet has a battery and charging section that lists 33W wired and 7.5W reverse wired charging only.",
    },
    "independent-endurance": {
      value: "Not available to Basis",
      measure: null,
      evidence: "Data pending",
      reportedBy: "none",
      sourceId: null,
      date: null,
      note: "Basis scores GSMArena's battery test, which it could not open for this phone. Notebookcheck measured 21h 58min of Wi-Fi browsing, a different test, so it is not scored.",
    },
    "esim-support": {
      value: "Dual nano-SIM, no eSIM",
      measure: "physical-only",
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Nothing's spec sheet says \"e-SIM: Yes (Japan only)\".",
    },
    "satellite-messaging": {
      value: "No satellite feature listed",
      measure: "none",
      evidence: "Confirmed absent",
      reportedBy: "manufacturer",
      sourceId: "nothing-intl-product",
      date: "2026-12-30",
      note: "Nothing's spec sheet has a full connectivity section (SIM, 2G to 5G bands, Wi-Fi, Bluetooth, location, NFC) with no satellite feature.",
    },
    "launch-price-usd": {
      value: "About $334 (8GB / 128GB, converted from £299 without the 20% UK tax)",
      measure: 334,
      evidence: "Official specification",
      reportedBy: "manufacturer",
      sourceId: "nothing-community-launch",
      date: "2026-07-07",
      note: "Converted from the official UK launch price at 0.74706 GBP/USD (ECB, 2026-07-07); the 20% UK VAT is taken out first (gov.uk).",
    },
  },
  useCases: {
    photography: {
      summary: "One useful camera: a 50MP main with stabilisation. There is no zoom lens.",
      chain: {
        spec: "50MP 1/2.76\" main with OIS, ultra-wide",
        hardware: "A small main sensor and no telephoto",
        capability: "Good daylight photos; zoom is digital only",
        benefit: "Enough for everyday snapshots",
        bestFor: "Everyday snapshots"
      },
      scenarios: [
        "Daylight photos of family and places",
        "Wide group photos"
      ],
      limitations: "Notebookcheck says the main camera quickly reaches its limits in low light. DXOMARK has not tested the phone."
    },
    video: {
      summary: "4K at 30fps with stabilisation, and no pro formats.",
      chain: {
        spec: "4K at 30fps, 1080p up to 60fps",
        hardware: "OIS on the main camera",
        capability: "Steady 4K30 clips; front and back cameras can record together",
        benefit: "Fine for family and travel clips",
        bestFor: "Occasional video"
      },
      scenarios: [
        "Short 4K clips outdoors",
        "Filming a moment and your reaction together"
      ],
      limitations: "4K only at 30fps. No log or RAW; no independent video test."
    },
    gaming: {
      summary: "Slow graphics, enough for light games.",
      chain: {
        spec: "Snapdragon 6 Gen 4 (Adreno 810), 120Hz AMOLED",
        hardware: "GPU scoring 960 in Wild Life Extreme",
        capability: "Smooth light games; demanding 3D titles need low settings",
        benefit: "Fine for a short break",
        bestFor: "Casual gamers"
      },
      scenarios: [
        "Light games at a high refresh rate",
        "Puzzle and card games"
      ],
      limitations: "960 points is low. Notebookcheck measured up to 49.4 °C on the surface under full load."
    },
    productivity: {
      summary: "A large screen for messages and reading, with short Android support.",
      chain: {
        spec: "6.77-inch AMOLED, 8GB RAM, 128GB, 3 years of OS updates",
        hardware: "Snapdragon 6 Gen 4",
        capability: "Comfortable reading and split-screen; slower heavy tasks",
        benefit: "A big screen for everyday apps",
        bestFor: "Messages, reading and media"
      },
      scenarios: [
        "Reading long documents",
        "Split-screen chat and browsing"
      ],
      limitations: "Only 3 years of Android updates and 128GB with no memory card slot (Notebookcheck). It can be hard to read in strong sun (Notebookcheck)."
    },
    battery: {
      summary: "A 5,200mAh battery with 33W charging. The battery test Basis scores is still missing; Notebookcheck measured 21h 58min of Wi-Fi browsing.",
      chain: {
        spec: "5,200mAh, 33W wired",
        hardware: "4nm Snapdragon 6 Gen 4",
        capability: "21h 58min of Wi-Fi browsing (Notebookcheck)",
        benefit: "Time for a long day of browsing",
        bestFor: "People who use a phone mostly for reading and browsing"
      },
      scenarios: [
        "A long day away from a charger",
        "A weekend with light use"
      ],
      limitations: "33W charging, no wireless charging, and no charger is listed in the box."
    }
  },
  strengths: [
    "21h 58min of Wi-Fi browsing in Notebookcheck's own test.",
    "A large 6.77-inch 120Hz AMOLED screen.",
    "A vapour chamber for cooling (Nothing claim).",
    "A design that stands out, with a row of lights on the back."
  ],
  weaknesses: [
    "No zoom camera and a small main sensor.",
    "Only 3 years of Android updates (6 years of security patches).",
    "No eSIM, except on the Japanese model.",
    "Hard to read in strong sun: 1,160 nits measured against 2,000 advertised (Notebookcheck)."
  ],
  verdict: {
    headline: "A big-screen phone with a design that stands out, but the Phone (4a) adds a zoom camera and a faster chip.",
    bestFor: [
      "People who use a phone mostly for reading and browsing",
      "People who want a phone that looks different",
      "Messages, reading and media"
    ],
    avoidIf: [
      "You want to zoom in on photos",
      "You need eSIM for travel",
      "You play demanding games"
    ],
    reasonToBuy: "A large 120Hz screen in a design that stands out.",
    reasonNotTo: "The Phone (4a) has a zoom camera and a faster chip, and was cheaper in some shops when Notebookcheck tested the (4b).",
    overlookedAdvantage: "The battery is rated for 1,400 charge cycles (Notebookcheck).",
    overlookedWeakness: "Outside India it comes with 128GB only, and there is no memory card slot (Notebookcheck)."
  },
  analysisUpdated: "2026-12",
  illustration: {
    frame: "#5B93D8",
    back: "#5A90D2",
    backAccent: "#3E6FAF",
    rear: {
      shape: "rounded-rect", anchor: "top-center", dx: 0, dy: 0.012, w: 0.96, h: 0.29, radius: 0.24,
      lenses: [
        { x: 0.14, y: 0.23, r: 0.095, ring: "double" },
        { x: 0.14, y: 0.62, r: 0.095, ring: "double" },
      ],
      extras: [
        { kind: "flash", x: 0.38, y: 0.36, r: 0.026 },
        { kind: "sensor", x: 0.47, y: 0.36, r: 0.026 },
      ],
    },
    body: { radius: 0.17, finish: "matte", keys: [{ side: "right", y: 0.24, len: 0.105 }, { side: "right", y: 0.38, len: 0.06 }, { side: "left", y: 0.24, len: 0.048 }] },
    lenses: 2,
    dims: { h: 164.4, w: 78.2, d: 8.6 },
    colour: "Blue",
    screen: ["#141414", "#3E6FAF", "#CFE0F5"],
    verified: {
      lenses: { url: "https://intl.nothing.tech/products/phone-4b", checked: "2026-12-30" },
      dims: { url: "https://intl.nothing.tech/products/phone-4b", checked: "2026-12-30" },
      colour: { url: "https://intl.nothing.tech/products/phone-4b", checked: "2026-12-30", method: "visual", seen: "The Blue back picture shows a mid-blue matte back with a clear panel over blue and grey parts at the top." },
      layout: { url: "https://intl.nothing.tech/products/phone-4b", checked: "2026-12-30", method: "visual", seen: "Straight-on back picture: a wide rounded clear panel across the top, two equal large lenses stacked at its left, and a small pill beside them holding the flash and a dark sensor." },
      body: { url: "https://intl.nothing.tech/products/phone-4b", checked: "2026-12-30", method: "visual", seen: "Solid blue back below the clear panel, rounded corners; a long and a short key on the phone's right side when facing the screen, and one key on the left." },
    },
    note: "Layout and body were read from the straight-on Blue back picture on Nothing's International Phone (4b) page (2026-12-30, visual) and re-drawn as original art; positions are estimated by eye. The row of square lights at the right has no kind in the schema, so it is not drawn. The front camera and bezel were not seen and are not drawn.",
  },
};

export default phone;
