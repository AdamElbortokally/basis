// Builds public/data/evidence.json (see lib/tested.ts) and lists a phone's pending independent tests.
// Build-time and server-render only: it reads the full phone data and the Arabic write-ups.
import { localizePhonePlain } from "./localize.ts";
import { scoreFactor } from "./scoring.ts";
import { TEST_KEYS, type EvidenceFile, type TestKey, type TestResult } from "./tested.ts";
import type { PhoneData } from "./types.ts";

/** A test that counts toward the score: evidenced, with a verified source (same rule as lib/scoring.ts). */
const evidenced = (p: PhoneData, k: TestKey) => scoreFactor(p, k, 1).counted;

/** The independent tests this phone is still waiting for, in TESTS order. */
export const pendingTests = (p: PhoneData, keys: readonly string[] = TEST_KEYS): TestKey[] =>
  TEST_KEYS.filter((k) => keys.includes(k) && !evidenced(p, k));

export function evidenceFile(list: PhoneData[], generated = new Date().toISOString()): EvidenceFile {
  return {
    generated,
    phones: Object.fromEntries(
      list.map((p) => {
        const ar = localizePhonePlain(p, "ar");
        const tests: Partial<Record<TestKey, TestResult>> = {};
        for (const k of TEST_KEYS) {
          if (!evidenced(p, k)) continue;
          const f = p.factors[k]!;
          const arValue = ar.factors[k]?.value;
          tests[k] = { v: f.value, ...(arValue && arValue !== f.value ? { ar: arValue } : {}), d: f.date };
        }
        return [p.identity.slug, { name: p.identity.model, tests }];
      }),
    ),
  };
}

