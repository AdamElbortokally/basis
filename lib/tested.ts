// "Tell me when it's tested": the independent tests a visitor can wait for, the shape of the small public
// file that says which of them each phone now has, and the comparison between the two. Kept free of phone
// data so the browser bundle stays small; the file itself is built by lib/evidence-file.ts.
import { msg } from "./i18n.ts";
import type { FactorKey } from "./types.ts";

/**
 * Factors that only an independent test can evidence, with the short name the banner uses.
 * ai-benchmark is left out on purpose: validation keeps it Data pending until a comparable test is adopted,
 * so offering to watch it would promise an alert that can't come.
 */
export const TESTS = {
  "independent-camera-score": msg("Independent camera test"),
  "independent-video-score": msg("Independent video test"),
  "gpu-benchmark": msg("Graphics benchmark"),
  "sustained-performance": msg("Sustained performance test"),
  "cpu-benchmark": msg("Processor benchmark"),
  "independent-endurance": msg("Independent battery test"),
} satisfies Partial<Record<FactorKey, string>>;
export type TestKey = keyof typeof TESTS;
export const TEST_KEYS = Object.keys(TESTS) as TestKey[];
export const isTestKey = (k: string): k is TestKey => k in TESTS;

/** The phone-page section (use-case id) where each test's result appears. */
export const TEST_SECTION: Record<TestKey, string> = {
  "independent-camera-score": "photography",
  "independent-video-score": "video",
  "gpu-benchmark": "gaming",
  "sustained-performance": "gaming",
  "cpu-benchmark": "productivity",
  "independent-endurance": "battery",
};

/** One published test result: display value (Arabic `ar` only where it differs) and the test's date. */
export interface TestResult {
  v: string;
  ar?: string;
  d: string | null;
}
/** public/data/evidence.json: for each phone, its name and only the independent tests it has. */
export interface EvidenceFile {
  generated: string;
  phones: Record<string, { name: string; tests: Partial<Record<TestKey, TestResult>> }>;
}

/** What the visitor saved: a phone and the tests it was waiting for when they pressed the button. */
export interface TestWatch {
  slug: string;
  tests: TestKey[];
  /** YYYY-MM-DD */
  since: string;
}

export interface Landed {
  slug: string;
  name: string;
  test: TestKey;
  result: TestResult;
}

/** Watched tests that the published file now has a result for. Phones missing from the file are skipped. */
export function landed(watches: TestWatch[], file: EvidenceFile): Landed[] {
  return watches.flatMap((w) => {
    const ph = file.phones[w.slug];
    if (!ph) return [];
    return w.tests.flatMap((k) => (ph.tests[k] ? [{ slug: w.slug, name: ph.name, test: k, result: ph.tests[k]! }] : []));
  });
}
