"use client";

import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";
import { unwatchTests, useTestWatches, watchTests } from "../lib/test-watch.ts";
import { TESTS, type TestKey } from "../lib/tested.ts";

/**
 * "Tell me when it's tested": remembers this phone's pending independent tests on this device, and
 * TestAlerts shows a banner on a later visit once one has a result. Renders nothing when `tests` is empty.
 */
export function WatchTests({ slug, tests }: { slug: string; tests: TestKey[] }) {
  const locale = useLocale();
  const w = useTestWatches().find((x) => x.slug === slug);
  const watching = !!w && tests.every((k) => w.tests.includes(k));
  if (!tests.length) return null;
  const names = tests.map((k) => t(locale, TESTS[k])).join(locale === "ar" ? "، " : ", ");
  return (
    <div className="test-watch">
      <p>{t(locale, "Not independently tested yet: {tests}.", { tests: names })}</p>
      <button
        type="button"
        className={`watch-btn${watching ? " on" : ""}`}
        aria-pressed={watching}
        onClick={() => (watching ? unwatchTests(slug, tests) : watchTests(slug, tests))}
      >
        {watching ? t(locale, "✓ We'll tell you when it's tested") : t(locale, "Tell me when it's tested")}
      </button>
      <small>{t(locale, "Saved on this device only. Basis shows a banner on a later visit once a result is published.")}</small>
    </div>
  );
}
