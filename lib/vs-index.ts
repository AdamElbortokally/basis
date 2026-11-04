// The /vs/ index: every featured pair, grouped by the question a buyer is asking, with a one-line verdict.
// Groups and verdicts are derived from phone data and lib/compare.ts; nothing here is typed per pair.
import { compare } from "./compare.ts";
import { msg, t, type Locale } from "./i18n.ts";
import { classOf } from "./scoring.ts";
import type { PhoneData } from "./types.ts";

export type VsGroupId = "upgrade" | "brand" | "class" | "cross";

export const VS_GROUPS: { id: VsGroupId; title: ReturnType<typeof msg>; blurb: ReturnType<typeof msg> }[] = [
  { id: "upgrade", title: msg("Is the newer one worth it?"), blurb: msg("The same brand's newer phone against its older one, released at least six months apart.") },
  { id: "class", title: msg("Rivals in the same price class"), blurb: msg("Phones from different brands in the same launch-price class, so they are scored on the same scale.") },
  { id: "brand", title: msg("Same brand, different phones"), blurb: msg("Two phones from one brand that were released less than six months apart.") },
  { id: "cross", title: msg("Across price classes"), blurb: msg("Different brands and different price classes: what the extra money buys, or what the cheaper phone gives up.") },
];

const days = (d: string) => Date.parse(d) / 86_400_000;

/** Which question a pair answers, from brand, release dates and price class. */
export function vsGroup(a: PhoneData, b: PhoneData): VsGroupId {
  if (a.identity.brand === b.identity.brand) return Math.abs(days(a.identity.released) - days(b.identity.released)) >= 182 ? "upgrade" : "brand";
  const ca = classOf(a);
  return ca !== null && ca === classOf(b) ? "class" : "cross";
}

/** One line from the same computed verdicts as the pair page: who leads in how many of the questions. */
export function vsVerdict(a: PhoneData, b: PhoneData, locale: Locale): string {
  const qs = compare(a, b, locale).questions;
  const wa = qs.filter((q) => q.winner === "a").length;
  const wb = qs.filter((q) => q.winner === "b").length;
  const n = qs.length;
  if (wa === wb && wa > 0) return t(locale, "Split decision: each phone leads in {n} areas.", { n: wa });
  if (wa === 0 && wb === 0) return qs.some((q) => q.winner === "tie") ? t(locale, "Too close to call on current evidence.") : t(locale, "Not enough evidence to call this yet.");
  const [lead, win, lose, other] = wa > wb ? [a, wa, wb, b] : [b, wb, wa, a];
  return lose === 0
    ? t(locale, "{phone} leads in {n} of {m} areas.", { phone: lead.identity.model, n: win, m: n })
    : t(locale, "{phone} leads in {n} of {m} areas, {other} in {k}.", { phone: lead.identity.model, n: win, m: n, other: other.identity.model, k: lose });
}
