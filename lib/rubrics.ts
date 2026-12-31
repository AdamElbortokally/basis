// Shared rubric registry. One definition per factor, used for every phone, so a
// score on one page means the same thing on every other page. Adding a phone
// never touches this file; changing a rubric changes every phone at once.

import type { ClassId, FactorKey, PriorityId } from "./types.ts";

export type Rubric =
  | {
      kind: "numeric";
      /** Value that rates 0/10. */
      worst: number;
      /** Value that rates 10/10. Can be lower than `worst` when less is better (price). */
      best: number;
      unit: string;
      /**
       * Value that rates 10/10 when a phone is scored against its own price class, where that differs
       * from `best`. Roughly what the strongest phones in each class reach. `worst` never changes.
       */
      classBest?: Partial<Record<ClassId, number>>;
    }
  | {
      kind: "levels";
      levels: Record<string, { rating: number; label: string }>;
    }
  | {
      /**
       * Not rated by a fixed formula on its own: the rating is relative to the whole catalogue and is
       * computed in lib/scoring.ts (Value). Evidence for it is still a figure with a source.
       */
      kind: "relative";
      unit: string;
    };

export interface FactorDefinition {
  key: FactorKey;
  name: string;
  /** What the factor stands for, in one sentence. Shown in evidence tables. */
  meaning: string;
  rubric: Rubric;
  /** Plain-language explanation of the rubric. Shown in "How this score was calculated". */
  rubricNote: string;
  /** When set and that factor is evidenced, this factor's rating can't exceed that factor's rating. */
  cappedBy?: FactorKey;
  /**
   * Yes/no features only: the measure that means "the feature is not there". A factor may be marked
   * "Confirmed absent" only when this is set, and then it scores exactly this measure. Measurements
   * (benchmarks, capacities, sizes, test scores) never have one.
   */
  absent?: number | string;
}

const d = (def: FactorDefinition) => def;

export const FACTORS: Record<FactorKey, FactorDefinition> = {
  "main-sensor-size": d({
    key: "main-sensor-size",
    name: "Main camera sensor size",
    meaning: "A larger sensor collects more light per shot, which helps in dim scenes and gives natural background blur.",
    rubric: { kind: "numeric", worst: 0.33, best: 1.0, unit: "inch-type (1/x\" as a decimal)", classBest: { budget: 0.6, mid: 0.714, "lower-flagship": 0.8 } },
    rubricNote: "1/3-inch type (0.33), typical of budget phones, rates 0; 1-inch type (1.00) rates 10; linear in between.",
  }),
  "telephoto-optical-zoom": d({
    key: "telephoto-optical-zoom",
    name: "Longest native optical zoom",
    meaning: "The longest lens that zooms optically, before digital cropping.",
    rubric: { kind: "numeric", worst: 1, best: 5, unit: "× relative to the main camera", classBest: { budget: 3, mid: 3.5 } },
    rubricNote: "No telephoto (1×) rates 0; 3× rates 5; 5× native or longer rates 10; linear in between. Cropped 'optical-quality' zoom is not counted.",
  }),
  "ultrawide-resolution": d({
    key: "ultrawide-resolution",
    name: "Ultra-wide camera resolution",
    meaning: "Resolution of the widest rear camera, which affects detail in landscapes, interiors and macro shots.",
    rubric: { kind: "numeric", worst: 0, best: 50, unit: "MP", classBest: { budget: 8, mid: 13 } },
    rubricNote: "No ultra-wide rates 0; 12MP rates 2.4; 50MP rates 10; linear in between.",
  }),
  "independent-camera-score": d({
    key: "independent-camera-score",
    name: "Independent camera test",
    meaning: "An overall camera score from an independent lab test (DXOMARK Camera).",
    rubric: { kind: "numeric", worst: 80, best: 180, unit: "DXOMARK Camera points", classBest: { budget: 120, mid: 140, "lower-flagship": 165 } },
    rubricNote: "80 points (entry-level phones) rates 0; 180 points rates 10 (a little above the best result measured so far); linear in between.",
  }),
  "max-4k-framerate": d({
    key: "max-4k-framerate",
    name: "Highest 4K frame rate",
    meaning: "The fastest frame rate available at 4K, which decides how much smooth slow motion you can capture at full detail.",
    rubric: { kind: "numeric", worst: 0, best: 120, unit: "fps at 4K", classBest: { budget: 30, mid: 60 } },
    rubricNote: "No 4K rates 0; 4K at 30fps rates 2.5; 4K at 60fps rates 5; 4K at 120fps rates 10; linear in between.",
  }),
  "pro-video-formats": d({
    key: "pro-video-formats",
    name: "Professional video formats",
    meaning: "Log and RAW recording keep more information for colour grading in an editing workflow.",
    rubric: {
      kind: "levels",
      levels: {
        none: { rating: 3, label: "No log or RAW video listed" },
        log: { rating: 8, label: "Log video listed" },
        "log-and-raw": { rating: 10, label: "Log and RAW/ProRes-class video listed" },
      },
    },
    rubricNote: "No log or RAW = 3; log profile = 8; log plus a RAW or ProRes-class format = 10.",
    absent: "none",
  }),
  "independent-video-score": d({
    key: "independent-video-score",
    name: "Independent video test",
    meaning: "The video sub-score from an independent lab test (DXOMARK Camera video).",
    rubric: { kind: "numeric", worst: 80, best: 185, unit: "DXOMARK video points", classBest: { budget: 120, mid: 140, "lower-flagship": 170 } },
    rubricNote: "80 points (entry-level phones) rates 0; 185 points rates 10 (a little above the best result measured so far); linear in between.",
  }),
  "display-refresh-rate": d({
    key: "display-refresh-rate",
    name: "Maximum display refresh rate",
    meaning: "How many times per second the screen can redraw, which affects how smooth games and scrolling look.",
    rubric: { kind: "numeric", worst: 60, best: 144, unit: "Hz", classBest: { budget: 120, mid: 120 } },
    rubricNote: "60Hz rates 0; 144Hz rates 10; linear in between.",
  }),
  "cooling-design": d({
    key: "cooling-design",
    name: "Listed cooling design",
    meaning: "Whether the manufacturer lists a vapor chamber, which spreads heat to delay throttling.",
    rubric: {
      kind: "levels",
      levels: {
        graphite: { rating: 5, label: "Graphite/passive spreading only" },
        "vapor-chamber": { rating: 8, label: "Vapor chamber listed" },
      },
    },
    rubricNote: "Graphite only = 5; vapor chamber listed = 8. A listed design is a claim, not proof of sustained performance, so it never rates 10.",
  }),
  "gpu-benchmark": d({
    key: "gpu-benchmark",
    name: "Graphics benchmark",
    meaning: "Peak graphics performance in 3DMark Wild Life Extreme (unlimited), an independent cross-platform test.",
    rubric: { kind: "numeric", worst: 0, best: 8500, unit: "3DMark Wild Life Extreme points", classBest: { budget: 1000, mid: 3000, "lower-flagship": 7000 } },
    rubricNote: "0 points rates 0; 8,500 points rates 10 (a little above the fastest result measured so far); linear in between, so budget chips score in proportion to their measured speed.",
  }),
  "sustained-performance": d({
    key: "sustained-performance",
    name: "Sustained performance",
    meaning: "How much of its peak graphics performance the phone keeps over a long stress test (3DMark stability).",
    rubric: { kind: "numeric", worst: 40, best: 100, unit: "% stability" },
    rubricNote:
      "40% stability rates 0; 100% (no throttling at all) rates 10; linear in between. Capped at the graphics benchmark rating: keeping a slow peak steady is not strong sustained performance.",
    cappedBy: "gpu-benchmark",
  }),
  "display-size": d({
    key: "display-size",
    name: "Display size",
    meaning: "Screen diagonal. More screen means more room for documents and split-screen work, at the cost of pocketability.",
    rubric: { kind: "numeric", worst: 6, best: 8.4, unit: "inches" },
    rubricNote: "6.0 inches rates 0; 8.4 inches (a little above the largest inner screen of a book-style foldable measured so far, 8.0) rates 10; linear in between. Rated for productivity only.",
  }),
  ram: d({
    key: "ram",
    name: "Memory (RAM)",
    meaning: "Working memory for keeping apps open and running on-device features.",
    rubric: { kind: "numeric", worst: 4, best: 16, unit: "GB (base model)", classBest: { budget: 8, mid: 12 } },
    rubricNote: "4GB rates 0; 8GB rates 3.3; 16GB rates 10; linear in between. Base configuration.",
  }),
  "base-storage": d({
    key: "base-storage",
    name: "Base storage",
    meaning: "Storage in the cheapest configuration.",
    rubric: { kind: "numeric", worst: 64, best: 512, unit: "GB", classBest: { budget: 128, mid: 256 } },
    rubricNote: "64GB rates 0; 512GB rates 10; linear in between.",
  }),
  "software-support-years": d({
    key: "software-support-years",
    name: "Published software support",
    meaning: "Years of OS and security updates the manufacturer has committed to in writing.",
    rubric: { kind: "numeric", worst: 2, best: 8, unit: "years" },
    rubricNote: "2 years rates 0; 8 years rates 10 (a year above the longest commitment made so far, 7); linear in between. No written commitment = Data pending.",
  }),
  "cpu-benchmark": d({
    key: "cpu-benchmark",
    name: "Processor benchmark",
    meaning: "Multi-core processor performance in Geekbench 6, an independent cross-platform test.",
    rubric: { kind: "numeric", worst: 1000, best: 13500, unit: "Geekbench 6 multi-core points", classBest: { budget: 3000, mid: 5000, "lower-flagship": 10500 } },
    rubricNote: "1,000 points rates 0; 13,500 points rates 10 (a little above the best result measured so far); linear in between.",
  }),
  "battery-capacity": d({
    key: "battery-capacity",
    name: "Battery capacity",
    meaning: "Rated battery capacity. A starting point only: efficiency decides real endurance.",
    rubric: { kind: "numeric", worst: 3000, best: 10000, unit: "mAh" },
    rubricNote: "3,000mAh rates 0; 10,000mAh rates 10 (a little above the largest measured so far); linear in between. Where regions differ, the lower figure is scored and both are shown. Once a measured endurance result exists capacity counts for little, because endurance already reflects it.",
  }),
  "wired-charging": d({
    key: "wired-charging",
    name: "Maximum wired charging",
    meaning: "Peak wired charging power the manufacturer lists.",
    rubric: { kind: "numeric", worst: 10, best: 100, unit: "W" },
    rubricNote: "10W rates 0; 100W or more rates 10; linear in between.",
  }),
  "wireless-charging": d({
    key: "wireless-charging",
    name: "Maximum wireless charging",
    meaning: "Peak wireless charging power the manufacturer lists.",
    rubric: { kind: "numeric", worst: 0, best: 50, unit: "W", classBest: { budget: 15, mid: 15 } },
    rubricNote: "No wireless charging rates 0; 50W or more rates 10; linear in between.",
    absent: 0,
  }),
  "independent-endurance": d({
    key: "independent-endurance",
    name: "Independent battery endurance",
    meaning: "Measured battery life in GSMArena's Active Use Score test.",
    rubric: { kind: "numeric", worst: 8, best: 27, unit: "hours (GSMArena Active Use Score)" },
    rubricNote: "8 hours rates 0; 27 hours rates 10 (a little above the longest measured so far); linear in between.",
  }),
  "esim-support": d({
    key: "esim-support",
    name: "SIM flexibility",
    meaning: "Whether you can use a physical SIM, an eSIM, or both — which matters for travel and local SIMs abroad.",
    rubric: {
      kind: "levels",
      levels: {
        "physical-only": { rating: 4, label: "Physical SIM only" },
        "esim-only": { rating: 7, label: "eSIM only" },
        "physical-and-esim": { rating: 10, label: "Physical SIM and eSIM" },
      },
    },
    rubricNote: "Physical only = 4; eSIM only = 7; physical plus eSIM = 10. Scored on the most restrictive version sold in Egypt or Saudi Arabia. If neither is known, on the most restrictive version Basis has confirmed in another country, such as the US, the UK or India. Versions sold in China are not scored.",
    absent: "physical-only",
  }),
  "satellite-messaging": d({
    key: "satellite-messaging",
    name: "Satellite communication",
    meaning: "Off-grid communication by satellite where the service is offered.",
    rubric: {
      kind: "levels",
      levels: {
        none: { rating: 0, label: "No satellite feature listed" },
        "emergency-only": { rating: 7, label: "Emergency satellite feature listed" },
        messaging: { rating: 10, label: "Satellite messaging beyond emergencies listed" },
      },
    },
    rubricNote: "None = 0; emergency only = 7; general messaging = 10. Availability depends on country.",
    absent: "none",
  }),
  "ip-rating": d({
    key: "ip-rating",
    name: "Dust and water resistance",
    meaning: "The IP rating the manufacturer lists: how well the body keeps out dust and water, which matters for rain, pools, beaches and everyday spills.",
    rubric: {
      kind: "levels",
      levels: {
        none: { rating: 0, label: "No IP rating listed" },
        ip52: { rating: 1, label: "IP52: dust-protected, resists light vertical drips" },
        ip53: { rating: 2, label: "IP53: dust-protected, spray-resistant" },
        ip54: { rating: 3, label: "IP54: dust-protected, splash-resistant" },
        ip48: { rating: 4, label: "IP48: survives deeper immersion, but only limited dust protection" },
        ip64: { rating: 4, label: "IP64: dust-tight, resists splashes" },
        ip65: { rating: 5, label: "IP65: dust-tight, resists water jets" },
        ip66: { rating: 5.5, label: "IP66: dust-tight, resists powerful water jets" },
        ip67: { rating: 6.5, label: "IP67: dust-tight, survives brief immersion" },
        ip68: { rating: 8, label: "IP68: dust-tight, survives deeper immersion" },
        ip69: { rating: 10, label: "IP68 with IP69: also resists hot high-pressure water jets" },
      },
    },
    rubricNote:
      "No listed rating = 0; IP52 = 1; IP53 = 2; IP54 = 3; IP48 and IP64 = 4; IP65 = 5; IP66 = 5.5; IP67 = 6.5; IP68 = 8; IP68 together with IP69 = 10. The first digit is dust (6 is dust-tight, 4 only keeps out objects over 1 mm, which is why IP48 rates below IP65 although it survives immersion), the second is water. The rating is the maker's, tested by the maker, so it is a claim about the lab, not about years of use. An optional factor: it counts only once a phone's rating is evidenced.",
    absent: "none",
  }),
  "display-peak-brightness": d({
    key: "display-peak-brightness",
    name: "Peak screen brightness",
    meaning: "The brightest the screen can get in a small bright area, as the manufacturer lists it. It decides how readable the screen is in direct sun.",
    rubric: { kind: "numeric", worst: 600, best: 4500, unit: "nits (peak, manufacturer-listed)" },
    rubricNote:
      "600 nits rates 0; 4,500 nits rates 10; linear in between. A peak figure is a claim for a short moment, not what the screen holds for a whole outdoor afternoon, and it is not an independent measurement. Figures of 4,500 nits or more (single-window “local peak” or lab-scenario claims) are not comparable with the others, so they stay pending with the figure in the note. An optional factor: it counts only once a phone's figure is evidenced.",
  }),
  "launch-price-usd": d({
    key: "launch-price-usd",
    name: "US launch price",
    meaning: "The manufacturer's US launch price for the base configuration. It is the input to Value, not a quality in itself.",
    rubric: { kind: "relative", unit: "USD" },
    rubricNote:
      "Price is not rated by itself, because cheap is not the same as good value. Value compares the phone's overall score with the overall score its price typically buys across the Basis catalogue (a log-linear fit, recomputed at every build and fitted without the phone being judged): 5 means fair, above 5 means the phone delivers more than the price usually buys. No US launch price, or no solid overall score = Data pending.",
  }),
};

export interface GroupDefinition {
  id: PriorityId;
  name: string;
  /** Short question used on compare pages. */
  question: string;
  factors: GroupFactor[];
}

export interface GroupFactor {
  key: FactorKey;
  weight: number;
  /**
   * An extra factor that adds to the group only when it is evidenced: while it is pending it changes
   * neither the score nor the coverage, so a phone is neither helped nor hurt by data that is not there yet.
   */
  optional?: boolean;
  /**
   * The weight this factor takes instead when `key` is NOT evidenced (a proxy stepping in for the measurement
   * it stands in for). It changes the mix of the score only; coverage is always counted on the base weights, so
   * a missing measurement never makes a score look better evidenced.
   */
  weightWithout?: { key: FactorKey; weight: number };
}

export const GROUPS: Record<PriorityId, GroupDefinition> = {
  photography: {
    id: "photography",
    name: "Photography",
    question: "Which takes better photos?",
    factors: [
      { key: "main-sensor-size", weight: 25 },
      { key: "telephoto-optical-zoom", weight: 25 },
      { key: "ultrawide-resolution", weight: 15 },
      { key: "independent-camera-score", weight: 35 },
    ],
  },
  video: {
    id: "video",
    name: "Video",
    question: "Which is the better video camera?",
    factors: [
      { key: "max-4k-framerate", weight: 35 },
      { key: "pro-video-formats", weight: 30 },
      { key: "independent-video-score", weight: 35 },
    ],
  },
  gaming: {
    id: "gaming",
    name: "Gaming",
    question: "Which handles demanding games better?",
    factors: [
      { key: "display-refresh-rate", weight: 15 },
      { key: "cooling-design", weight: 10 },
      { key: "gpu-benchmark", weight: 40 },
      { key: "sustained-performance", weight: 35 },
    ],
  },
  productivity: {
    id: "productivity",
    name: "Productivity",
    question: "Which is the better work tool?",
    factors: [
      { key: "display-size", weight: 15 },
      { key: "ram", weight: 15 },
      { key: "base-storage", weight: 10 },
      { key: "software-support-years", weight: 25 },
      { key: "cpu-benchmark", weight: 35 },
      // Outdoor readability: adds weight only once a phone's figure is evidenced, so nothing moves while it is pending.
      { key: "display-peak-brightness", weight: 10, optional: true },
    ],
  },
  battery: {
    id: "battery",
    name: "Battery",
    question: "Which lasts longer and charges better?",
    factors: [
      // Capacity is a proxy for endurance: it weighs 10 beside a measured result and 40 when there is none.
      { key: "battery-capacity", weight: 10, weightWithout: { key: "independent-endurance", weight: 40 } },
      { key: "wired-charging", weight: 20 },
      { key: "wireless-charging", weight: 10 },
      { key: "independent-endurance", weight: 60 },
    ],
  },
  travel: {
    id: "travel",
    name: "Travel",
    question: "Which is easier to travel with?",
    factors: [
      { key: "esim-support", weight: 55 },
      { key: "independent-endurance", weight: 30 },
      { key: "satellite-messaging", weight: 15 },
      // Rain, pools and beaches: adds weight only once a phone's rating is evidenced.
      { key: "ip-rating", weight: 10, optional: true },
    ],
  },
  value: {
    id: "value",
    name: "Value",
    question: "Which gives more for the money?",
    factors: [{ key: "launch-price-usd", weight: 100 }],
  },
};
