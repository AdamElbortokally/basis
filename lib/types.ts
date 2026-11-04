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

/** Matcher priorities. Travel, AI and Value are scored groups but not deep dives. */
export const PRIORITY_IDS = [
  "photography",
  "video",
  "gaming",
  "battery",
  "productivity",
  "travel",
  "ai",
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
  "ai-benchmark",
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

export interface Illustration {
  frame: string;
  back: string;
  backAccent: string;
  camera: "island-3" | "island-wide" | "bar" | "circle" | "corner-square" | "pill-vertical" | "pill-horizontal";
  screen: [string, string, string];
  /** Rear lenses drawn (default 3). Illustrative only. */
  lenses?: 1 | 2 | 3 | 4;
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
     * launchPriceUSD must equal round(amount / perUSD); display must say it is converted.
     */
    converted?: {
      amount: number;
      currency: string;
      /** Units of `currency` per US dollar. */
      perUSD: number;
      /** When the rate was taken, "YYYY-MM" or "YYYY-MM-DD". */
      asOf: string;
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
