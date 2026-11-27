// Data audit: looks for things the evidence rules forbid or that disagree with each other, beyond what
// scripts/validate.ts enforces. Report-only: never part of the build, changes nothing, exits 0.
//   npm run audit:data            findings grouped by check
//   npm run audit:data -- --json out.json
// A finding is a question for a human with the source open, not a verdict: some are deliberate (a scored regional
// figure with the other region in a note), and the report (docs/reports/2026-11-data-audit.md) says which.
import { writeFileSync } from "node:fs";
import { phones } from "../data/phones/index.ts";
import type { PhoneData } from "../lib/types.ts";

interface Finding {
  check: string;
  slug: string;
  where: string;
  detail: string;
}
const out: Finding[] = [];
const add = (check: string, p: PhoneData, where: string, detail: string) => out.push({ check, slug: p.identity.slug, where, detail });

const OFFICIAL = new Set(["Official specification", "Manufacturer claim", "Confirmed absent"]);
/** Words in a note that say the figure is not the maker's own statement. */
const UNVERIFIED = /\b(reported|reportedly|leak(?:ed|s)?|rumou?r(?:ed|s)?|spec(?:ification)? database|according to (?:gsmarena|phonearena|nanoreview)|gsmarena lists|unconfirmed|not confirmed by)\b/i;
const num = (s: string | undefined | null) => {
  const m = s?.match(/\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};
/** Brand names as a publisher may write them ("Google Store", "Samsung Newsroom", "HONOR Global"). */
const publisherIsMaker = (p: PhoneData, publisher: string) => {
  const b = p.identity.brand.toLowerCase();
  const pub = publisher.toLowerCase();
  const alias: Record<string, string[]> = { xiaomi: ["xiaomi", "redmi", "mi.com"], google: ["google"], apple: ["apple"], motorola: ["motorola", "lenovo"], nothing: ["nothing"] };
  return (alias[b] ?? [b]).some((a) => pub.includes(a));
};

for (const p of phones) {
  const ids = new Set(p.sources.map((s) => s.id));
  const used = new Set<string>();
  const use = (id: string | null | undefined, where: string) => {
    if (!id) return;
    used.add(id);
    if (!ids.has(id)) add("sourceId missing from sources", p, where, id);
  };
  use(p.identity.releaseSourceId, "identity.releaseSourceId");
  use(p.pricing.sourceId, "pricing.sourceId");
  for (const s of p.specs) use(s.sourceId, `specs.${s.label}`);
  for (const [key, f] of Object.entries(p.factors)) {
    if (!f) continue;
    use(f.sourceId, `factors.${key}`);
    for (const v of f.variants ?? []) use(v.sourceId, `factors.${key}.variants`);
    const src = p.sources.find((s) => s.id === f.sourceId);
    const pending = f.evidence === "Data pending";
    if (pending && (f.measure !== null || f.sourceId !== null || f.date !== null)) add("Data pending with a measure, source or date", p, `factors.${key}`, `measure ${JSON.stringify(f.measure)}, source ${f.sourceId}, date ${f.date}`);
    if (!pending && OFFICIAL.has(f.evidence) && UNVERIFIED.test(`${f.note ?? ""} ${f.value}`)) add("official evidence with an unverified-sounding note", p, `factors.${key}`, `${f.evidence}: ${f.note ?? f.value}`);
    if (!pending && src && src.status !== "verified") add("evidence on an unavailable source", p, `factors.${key}`, `${f.evidence} from ${src.id} (${src.status})`);
    if (!pending && src && OFFICIAL.has(f.evidence) && !publisherIsMaker(p, src.publisher)) add("official evidence from a non-maker publisher", p, `factors.${key}`, `${f.evidence} from "${src.publisher}" (${src.id})`);
    if (!pending && src && f.evidence === "Independent measurement" && publisherIsMaker(p, src.publisher)) add("independent measurement from the maker", p, `factors.${key}`, `${src.publisher} (${src.id})`);
    if (!pending && f.reportedBy === "manufacturer" && !OFFICIAL.has(f.evidence)) add("reportedBy does not match evidence", p, `factors.${key}`, `${f.evidence} / ${f.reportedBy}`);
  }
  // Illustration proofs name their own URLs; sources referenced there by URL count as used.
  const illus = JSON.stringify((p as { illustration?: unknown }).illustration ?? {});
  for (const s of p.sources) if (!used.has(s.id) && !(s.url && illus.includes(s.url))) add("source never cited", p, `sources.${s.id}`, s.name);

  // Dates.
  // Compare at the precision both dates share: "2026-03" (month only) is not before "2026-03-02".
  const shared = Math.min(p.identity.announced?.length ?? 0, p.identity.released?.length ?? 0);
  if (p.identity.announced && p.identity.released && p.identity.released.slice(0, shared) < p.identity.announced.slice(0, shared)) add("released before announced", p, "identity", `${p.identity.announced} → ${p.identity.released}`);

  // Display size: identity, factor, spec row.
  const sizeId = num(p.identity.displaySize);
  const sizeF = p.factors["display-size"];
  if (sizeF && typeof sizeF.measure === "number" && sizeId !== null && Math.abs(sizeF.measure - sizeId) > 0.011) add("display size disagrees", p, "identity vs factor", `${p.identity.displaySize} vs ${sizeF.measure}`);
  const sizeRow = p.specs.find((s) => /^display$/i.test(s.group) && /size/i.test(s.label));
  const sizeRowN = num(sizeRow?.value.match(/(\d+(?:\.\d+)?)\s*(?:-|\s)?(?:inch|in\b|″|")/i)?.[1]);
  if (sizeRowN !== null && sizeId !== null && Math.abs(sizeRowN - sizeId) > 0.011) add("display size disagrees", p, "identity vs spec row", `${p.identity.displaySize} vs "${sizeRow!.value}"`);

  // Weight: identity vs the spec row that lists grams.
  const wId = num(p.identity.weight);
  const wRow = p.specs.find((s) => /weight/i.test(s.label) || /\d\s*g\b/.test(s.value) && /design/i.test(s.group));
  const wRowN = num(wRow?.value.match(/(\d{3}(?:\.\d+)?)\s*g(?:rams?)?\b/i)?.[1]);
  if (wRowN !== null && wId !== null && Math.abs(wRowN - wId) > 0.5) add("weight disagrees", p, "identity vs spec row", `${p.identity.weight} vs "${wRow!.value}"`);

  // RAM and storage: factor vs the configuration pricing.display names.
  const cfg = p.pricing.display.match(/(\d+)\s*GB\s*\/\s*(\d+)\s*(GB|TB)/i);
  const ram = p.factors.ram?.measure;
  const sto = p.factors["base-storage"]?.measure;
  if (cfg && typeof ram === "number" && Number(cfg[1]) !== ram) add("RAM disagrees with the priced configuration", p, "factors.ram vs pricing.display", `${ram} GB vs "${p.pricing.display}"`);
  if (cfg && typeof sto === "number" && Number(cfg[2]) * (cfg[3].toUpperCase() === "TB" ? 1024 : 1) !== sto) add("storage disagrees with the priced configuration", p, "factors.base-storage vs pricing.display", `${sto} GB vs "${p.pricing.display}"`);

  // Launch price factor vs pricing.
  const lp = p.factors["launch-price-usd"];
  if (lp && lp.evidence !== "Data pending" && lp.measure !== p.pricing.launchPriceUSD) add("launch price factor disagrees with pricing", p, "factors.launch-price-usd", `${lp.measure} vs ${p.pricing.launchPriceUSD}`);

  // A factor note that talks about the drawing, not the figure.
  for (const [key, f] of Object.entries(p.factors))
    if (f?.note && /re-drawn|redrawn|original art|drawing|cutout is drawn/i.test(f.note)) add("factor note about the drawing, not the figure", p, `factors.${key}`, f.note.slice(0, 120));
}

const by = new Map<string, Finding[]>();
for (const f of out) by.set(f.check, [...(by.get(f.check) ?? []), f]);
console.log(`Data audit: ${phones.length} phones, ${out.length} findings in ${by.size} checks (report-only)\n`);
for (const [check, fs] of by) {
  console.log(`■ ${check} (${fs.length})`);
  for (const f of fs) console.log(`  ${f.slug} ${f.where}: ${f.detail}`);
  console.log("");
}
const at = process.argv.indexOf("--json");
if (at >= 0) writeFileSync(process.argv[at + 1], JSON.stringify(out, null, 1));
