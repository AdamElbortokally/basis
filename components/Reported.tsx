import { rich } from "../lib/rich.tsx";
import type { Locale } from "../lib/i18n.ts";
import { reportedFor, reportedText } from "../lib/reported.ts";
import type { FactorEntry, FactorKey } from "../lib/types.ts";

/**
 * A figure from another site that Basis has not verified, under a fact that is still Data pending. Always says
 * so (with a no-break space, so a narrow column can never show "verified" on a line of its own), always names and links the site, and is display only: it never reaches a score (scripts/test-reported.ts).
 */
export function ReportedLine({ slug, factor, entry, locale }: { slug: string; factor: FactorKey; entry: FactorEntry | null; locale: Locale }) {
  const figure = reportedFor(slug, factor, entry);
  if (!figure) return null;
  const site = (
    <a href={figure.url} target="_blank" rel="noopener noreferrer">
      <bdi>{figure.by}</bdi>
    </a>
  );
  return (
    <span className="unproven">
      <b>
        <bdi>{reportedText(locale, factor, figure.value)}</bdi>
      </b>
      {figure.kind === "test"
        ? rich(locale, "Tested by {site}, not\u00a0verified by Basis: {test}", { site, test: <bdi>{figure.test}</bdi> })
        : rich(locale, "Reported by {site}, not\u00a0verified", { site })}
    </span>
  );
}
