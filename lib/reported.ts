// The one door to data/reported.ts: figures Basis has NOT verified, for display on a phone page only.
// Nothing that scores, ranks, matches, compares or exports may import this file (scripts/test-reported.ts).
import { reported, type ReportedFigure } from "../data/reported.ts";
import { t, type Locale } from "./i18n.ts";
import type { FactorEntry, FactorKey } from "./types.ts";

/** The unverified figure for a fact, only while Basis itself has nothing: any real evidence hides it. */
export function reportedFor(slug: string, key: FactorKey, entry: FactorEntry | null | undefined): ReportedFigure | null {
  if (entry && entry.evidence !== "Data pending") return null;
  return reported[slug]?.[key] ?? null;
}

/** The figure in plain words, in the page's language. The number is never changed, only given its unit. */
export function reportedText(locale: Locale, key: FactorKey, value: string): string {
  const plain = Number(value);
  if ((key === "cpu-benchmark" || key === "gpu-benchmark") && Number.isFinite(plain)) return t(locale, "{n} points", { n: plain });
  if (key === "wireless-charging" && value === "none") return t(locale, "No wireless charging");
  if (key === "cooling-design" && value === "vapor-chamber") return t(locale, "Vapor chamber");
  const battery = value.match(/^(\d+) mAh$/);
  if (battery) return t(locale, "{n} mAh", { n: Number(battery[1]) });
  const fps = key === "max-4k-framerate" ? value.match(/^(\d+) fps$/) : null;
  if (fps) return t(locale, "4K at {n} fps", { n: Number(fps[1]) });
  const zoom = key === "telephoto-optical-zoom" ? value.match(/^([\d.]+)x$/) : null;
  if (zoom) return t(locale, "{x}× optical", { x: zoom[1] });
  const support = value.match(/^\d+ \(OS (\d+), security (\d+) years\)$/);
  if (support) return t(locale, "OS updates: {os} · security updates: {n} years", { os: Number(support[1]), n: Number(support[2]) });
  return value;
}
