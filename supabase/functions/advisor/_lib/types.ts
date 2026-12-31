// Basis data model. Every phone file in /data/phones follows `PhoneData`.
// Scores are never stored: they are computed in lib/scoring.ts from factor
// evidence and the shared rubric registry in lib/rubrics.ts.

export const EVIDENCE_TYPES = [
  "Official specification",
  "Manufacturer claim",
  "Independent measurement",
  "Independent report",
  "Basis analysis",
  "Confirmed absent",
  "Data pending",
] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

/** Who produced the figure. Derived rules are enforced by scripts/validate.ts. */
export type ReportedBy = "manufacturer" | "independent" | "basis" | "none";

/** The five use cases every phone page explains in depth. */
export const CATEGORY_IDS = ["photography", "video", "gaming", "productivity", "battery"] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

/** Matcher priorities. Travel and Value are scored groups but not deep dives. */
export const PRIORITY_IDS = [
  "photography",
  "video",
  "gaming",
  "battery",
  "productivity",
  "travel",
  "value",
] as const;
export type PriorityId = (typeof PRIORITY_IDS)[number];

/**
 * Price classes. A phone's page scores it against phones of its own class, so a good budget phone
 * isn't marked down for not being a flagship. Never shown as a label. Comparisons across classes use
 * the full-market scale. See classOf in lib/scoring.ts.
 */
export const CLASS_IDS = ["budget", "mid", "lower-flagship", "flagship"] as const;
export type ClassId = (typeof CLASS_IDS)[number];

export const FACTOR_KEYS = [
  "main-sensor-size",
  "telephoto-optical-zoom",
  "ultrawide-resolution",
  "independent-camera-score",
  "max-4k-framerate",
  "pro-video-formats",
  "independent-video-score",
  "display-refresh-rate",
  "cooling-design",
  "gpu-benchmark",
  "sustained-performance",
  "display-size",
  "ram",
  "base-storage",
  "software-support-years",
  "cpu-benchmark",
  "battery-capacity",
  "wired-charging",
  "wireless-charging",
  "independent-endurance",
  "esim-support",
  "satellite-messaging",
  "ip-rating",
  "display-peak-brightness",
  "launch-price-usd",
] as const;
export type FactorKey = (typeof FACTOR_KEYS)[number];

export interface Source {
  id: string;
  /** Human-readable title, e.g. "Apple — iPhone 17 Pro technical specifications". */
  name: string;
  publisher: string;
  /** null only when status is "unavailable". */
  url: string | null;
  /** Month the page was checked, "YYYY-MM". */
  accessed: string;
  status: "verified" | "unavailable";
  note?: string;
}

/** A second figure when sources or regions disagree. Shown, never silently dropped. */
export interface FactorVariant {
  label: string;
  value: string;
  sourceId: string | null;
}

/** Evidence for one factor of one phone. Name, weight and unit live in the rubric registry. */
export interface FactorEntry {
  /** Display value, e.g. "1/1.28-inch type". */
  value: string;
  /** Machine value the rubric rates. number for numeric rubrics, level key for level rubrics. */
  measure: number | string | null;
  evidence: EvidenceType;
  reportedBy: ReportedBy;
  sourceId: string | null;
  /** Date of the source or test, "YYYY-MM" or "YYYY-MM-DD". */
  date: string | null;
  note?: string;
  variants?: FactorVariant[];
}

export interface RegionNote {
  sim: string;
  bands: string;
  charging: string;
  availability: string;
}

export interface SpecRow {
  group: string;
  label: string;
  value: string;
  sourceId: string | null;
}

export interface UseCase {
  /** One-sentence practical read for a normal buyer. */
  summary: string;
  chain: {
    spec: string;
    hardware: string;
    capability: string;
    benefit: string;
    bestFor: string;
  };
  scenarios: string[];
  limitations: string;
}

/** Camera-module layouts the renderer can draw. "generic" is the neutral placeholder used until a real layout is verified. */
export const CAMERA_LAYOUTS = [
  "generic",
  "island-3",
  "island-wide",
  "bar",
  "circle",
  "corner-square",
  "pill-vertical",
  "pill-horizontal",
  "square-2x2",
  "triangle",
  "ring",
] as const;
export type CameraLayout = (typeof CAMERA_LAYOUTS)[number];

/** Millimetres, copied from the phone's own Dimensions spec row (height, width, depth). */
export interface Dims {
  h: number;
  w: number;
  d: number;
}

/**
 * Where a drawn fact was checked: an official page that is also in the phone's `sources`.
 * `method: "text"` (default) means the page's own wording states the fact. `method: "visual"` means the
 * official page's pictures were looked at and the layout re-drawn as original art; `seen` then names what was
 * seen (e.g. "three lenses stacked in a vertical pill at top left, flash to the right"). Nothing is traced or copied.
 */
export interface IllustrationProof {
  url: string;
  /** YYYY-MM-DD (YYYY-MM is accepted for text proofs only). */
  checked: string;
  method?: "text" | "visual";
  /** Required for `visual`: the facts seen in the official pictures. */
  seen?: string;
}

// ---------- Parametric rear-camera model ----------
// Units: x, w, r and offsets in x are fractions of the BACK's width; y, h and offsets in y are fractions of the
// BACK's height. Lens and extra positions are fractions of the module box (so they may sit just outside it, from -0.5 to 1.5).

export const MODULE_SHAPES = ["rounded-rect", "circle", "pill", "bar", "none"] as const;
/** "none" = no raised plate: the lenses sit directly on the back (the box is only a coordinate frame). "bar" = full-width band. */
export type ModuleShape = (typeof MODULE_SHAPES)[number];
export const MODULE_ANCHORS = ["top-left", "top-center", "top-right"] as const;
export type ModuleAnchor = (typeof MODULE_ANCHORS)[number];
export const LENS_RINGS = ["single", "double", "bare"] as const;
export type LensRing = (typeof LENS_RINGS)[number];
export const EXTRA_KINDS = ["flash", "sensor", "lidar", "mic", "laser-af"] as const;
export type ExtraKind = (typeof EXTRA_KINDS)[number];

export interface RearLens {
  /** Centre inside the module box, 0..1 (0.5 = middle). */
  x: number;
  y: number;
  /** Outer radius as a fraction of the back's width (a big lens is about 0.13, a small one 0.06). */
  r: number;
  /** "single" (default) one metal ring, "double" two rings, "bare" dark glass with no metal ring. */
  ring?: LensRing;
}
export interface RearExtra {
  kind: ExtraKind;
  x: number;
  y: number;
  /** Radius as a fraction of the back's width (default 0.03). */
  r?: number;
}
export interface RearModule {
  shape: ModuleShape;
  anchor: ModuleAnchor;
  /** Offset from the anchor: dx moves toward the centre of the back (top-center: positive = right), dy moves down. */
  dx: number;
  dy: number;
  w: number;
  h: number;
  /** Corner radius of a rounded-rect, as a fraction of the module's shorter side (0..0.5). Default 0.25. */
  radius?: number;
  /** Optional darker glass window inside the module (fractions of the module box), e.g. a visor behind the lenses. */
  glass?: { x: number; y: number; w: number; h: number; radius?: number };
  /** One entry per rear camera drawn; the count must equal `lenses`. */
  lenses: RearLens[];
  extras?: RearExtra[];
}

export const FRONT_STYLES = ["punch-hole", "pill", "island", "notch", "under-display"] as const;
/** under-display = no visible cutout. */
export type FrontStyle = (typeof FRONT_STYLES)[number];
export interface FrontCamera {
  style: FrontStyle;
  /** Horizontal centre as a fraction of the screen's width (0.5 = centre). Default 0.5. */
  x?: number;
  /** Cutout width as a fraction of the screen's width (defaults per style). */
  w?: number;
  /** Cutout height as a fraction of the screen's width (defaults per style). */
  h?: number;
}

export const KEY_SIDES = ["left", "right"] as const;
export interface SideKey {
  /** Side of the phone as you hold it facing the screen. (The back view shows it on the opposite edge, as in real life.) */
  side: (typeof KEY_SIDES)[number];
  /** Vertical centre and length as fractions of the phone's height. */
  y: number;
  len: number;
}
export const BACK_FINISHES = ["matte", "glossy", "glass", "transparent"] as const;
export type BackFinish = (typeof BACK_FINISHES)[number];
export interface BodyStyle {
  /** Corner radius as a fraction of the back's width (default 0.13). */
  radius?: number;
  /** Bezel thickness on the front as a fraction of the back's width (default 0.03). */
  bezel?: number;
  /** "flat" edges (default) or "curved" (screen and back roll into the frame). */
  edge?: "flat" | "curved";
  finish?: BackFinish;
  keys?: SideKey[];
}
/** Foldables. `cover` is the outer screen on the closed phone. */
export interface CoverScreen {
  /** Fractions of the closed phone's width (x, w) and height (y, h). */
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  /** "back" (flip: the cover is on the same face as the cameras) or "front" (book fold: the closed phone is drawn from the cover side). */
  face: "back" | "front";
  front?: FrontCamera;
}

export interface Illustration {
  frame: string;
  back: string;
  backAccent: string;
  /**
   * Named layout preset for the rear camera module. Anything but a verified layout must be "generic" (drawn
   * dashed). Presets are expanded to the parametric `RearModule` by the renderer. Omit when `rear` is given.
   */
  camera?: CameraLayout;
  /** Parametric rear module (takes the place of `camera`). Needs a layout proof with `method: "visual"`. */
  rear?: RearModule;
  screen: [string, string, string];
  /** Rear lenses drawn; must match the official rear-camera spec row. */
  lenses: 1 | 2 | 3 | 4;
  /** Front camera cutout. Omit when not verified (nothing is drawn). Needs `verified.front`. */
  front?: FrontCamera;
  /** Corner radius, bezel, edges, finish and side keys. Omit what is not verified. Needs `verified.body`. */
  body?: BodyStyle;
  /** Foldables: the outer screen. Needs a layout proof. */
  cover?: CoverScreen;
  /** "bar" (default), or "fold" (book style) / "flip" (clamshell). Drives the drawn shape. */
  form?: "bar" | "fold" | "flip";
  /** Official size. For fold/flip this is the unfolded size and `folded` the closed size. Omit when unpublished. */
  dims?: Dims;
  folded?: Dims;
  /** Official colour name the drawing depicts (hex values are an approximation of it). Omit when unverified. */
  colour?: string;
  /**
   * What the drawing has been checked against. Every field is a proof or null; null means "not verified",
   * and the drawing then stays neutral for that aspect. `verified: null` marks a phone with nothing checked.
   * `front` and `body` may be left out (same as null).
   */
  verified: {
    lenses: IllustrationProof | null;
    dims: IllustrationProof | null;
    colour: IllustrationProof | null;
    layout: IllustrationProof | null;
    front?: IllustrationProof | null;
    body?: IllustrationProof | null;
  } | null;
  /** Required: what is and isn't verified, shown in docs/ILLUSTRATION-AUDIT. */
  note: string;
}

export interface PhoneData {
  identity: {
    slug: string;
    /**
     * Slug of the phone this one directly replaces (the same model line, one generation earlier), set only
     * when that lineage is certain and the older phone is also on Basis. Drives "What changed from last year".
     */
    predecessor?: string;
    brand: string;
    model: string;
    announced: string;
    released: string;
    releaseSourceId: string;
    displaySize: string;
    weight: string;
  };
  pricing: {
    /** Launch price in USD for the base configuration, or null when there was no US launch price. */
    launchPriceUSD: number | null;
    /** e.g. "From $1,099 (256GB)" or "Price varies by market". */
    display: string;
    /**
     * Set when launchPriceUSD is converted from an official non-US launch price.
     * launchPriceUSD must equal round(amount without its tax / perUSD); display must say it is converted.
     */
    converted?: {
      amount: number;
      currency: string;
      /** Units of `currency` per US dollar. */
      perUSD: number;
      /** When the rate was taken, "YYYY-MM" or "YYYY-MM-DD". */
      asOf: string;
      /**
       * Tax inside `amount`, taken out before converting because US launch prices exclude sales tax.
       * Required for every currency in lib/converted.ts TAX_IN_PRICE (UK and UAE prices), forbidden for the others.
       */
      tax?: {
        /** Percent, e.g. 20. */
        rate: number;
        /** The official page that states the rate. */
        url: string;
        /** When that page was read, "YYYY-MM-DD". */
        checked: string;
      };
    };
    note: string;
    sourceId: string | null;
  };
  regional: {
    us: RegionNote;
    europe: RegionNote;
    middleEast: RegionNote;
    asia: RegionNote;
  };
  specs: SpecRow[];
  sources: Source[];
  factors: Partial<Record<FactorKey, FactorEntry>>;
  useCases: Record<CategoryId, UseCase>;
  strengths: string[];
  weaknesses: string[];
  verdict: {
    headline: string;
    bestFor: string[];
    avoidIf: string[];
    reasonToBuy: string;
    reasonNotTo: string;
    overlookedAdvantage: string;
    overlookedWeakness: string;
  };
  /** "YYYY-MM" — when the Basis analysis was last reviewed. Never implies live data. */
  analysisUpdated: string;
  illustration: Illustration;
}
