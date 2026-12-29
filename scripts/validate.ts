// Data validation. Runs before every build (`npm run build`) and fails it on any error.
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { phones } from "../data/phones/index.ts";
import { FEATURED_PAIRS, START_PAIR } from "../data/featured-pairs.ts";
import { explainers, explainerTexts } from "../data/explainers.ts";
import { glossary, glossaryById } from "../data/glossary.ts";
import { FACTORS, GROUPS } from "../lib/rubrics.ts";
import { rateFactor, scorePhone } from "../lib/scoring.ts";
import { BACK_FINISHES, CAMERA_LAYOUTS, CATEGORY_IDS, EXTRA_KINDS, EVIDENCE_TYPES, FACTOR_KEYS, FRONT_STYLES, KEY_SIDES, LENS_RINGS, MODULE_ANCHORS, MODULE_SHAPES } from "../lib/types.ts";
import type { FrontCamera, IllustrationProof, PhoneData, RearModule } from "../lib/types.ts";
import { SITE } from "../lib/site.ts";
import { FX } from "../data/fx.ts";
import { PRICES } from "../data/prices.ts";
import { PRICE_HISTORY } from "../data/price-history.ts";
import { OFFICIAL_STORES } from "../lib/offers.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { COUNTRIES, MARKETS } from "../lib/prices.ts";
import { SELLER_LINKS, SELLER_URL } from "../data/sellers.ts";
import { AVAILABILITY } from "../data/availability.ts";
import { checkAvailability } from "../lib/availability.ts";
import { LOCAL_BUY } from "../data/local-buy.ts";
import { WARRANTY } from "../data/warranty.ts";
import { checkLocalBuy, checkWarranty } from "../lib/local-buy.ts";
import { EU_LABELS } from "../data/eu-label.ts";
import { checkEuLabel } from "../lib/eu-label.ts";
import { EASY_MODES } from "../data/easy-modes.ts";
import { checkEasyModes } from "../lib/easy.ts";

/** Currencies pegged to the dollar, and the peg. */
const PEGS: Record<string, number> = { SAR: 3.75, AED: 3.6725, QAR: 3.64 };

/**
 * Battery praise ("long battery life", "strong endurance") needs a battery test behind it that rates at least this
 * (about the middle of the tested phones in December 2026). Otherwise the text gives the test's own figure.
 */
const BATTERY_PRAISE_MIN = 4.1;
const BATTERY_PRAISE = /(?:long|strong|great|excellent|good|solid|impressive|outstanding|reliable)(?:er|est)?[- ](?:\w+[- ]){0,2}(?:battery|endurance)|finally lasts/i;

const errors: string[] = [];
const warnings: string[] = [];
const err = (p: string, m: string) => errors.push(`✗ [${p}] ${m}`);
const warn = (p: string, m: string) => warnings.push(`! [${p}] ${m}`);
const filled = (s: unknown) => typeof s === "string" && s.trim().length > 0;
const MONTH = /^\d{4}-\d{2}$/;
const DATE = /^\d{4}-\d{2}(-\d{2})?$/;
const today = new Date().toISOString().slice(0, 10);

// The site address is resolved in next.config.ts (your own NEXT_PUBLIC_SITE_URL first, then the
// host's address on Netlify/Cloudflare/Vercel/Render). Only a value you set yourself is checked here,
// so a deploy never fails just because no domain has been chosen yet.
{
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl && !/^https:\/\/[^/]+/i.test(siteUrl))
    err("site", `NEXT_PUBLIC_SITE_URL is set to "${siteUrl}" — it must be an absolute https:// address`);
}

// The privacy policy and terms promise a working contact address. A production deploy without one fails,
// so the live site keeps its previous version; local and preview builds only warn.
if (!SITE.contactEmail) {
  const msg = "SITE.contactEmail in lib/site.ts is empty — the privacy policy, terms and contact page need a real inbox";
  if (process.env.VERCEL_ENV === "production") err("site", msg);
  else warn("site", msg);
} else if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(SITE.contactEmail)) err("site", `SITE.contactEmail "${SITE.contactEmail}" is not an email address`);
if (!/^\d{4}-\d{2}-\d{2}$/.test(SITE.legalUpdated) || SITE.legalUpdated > today) err("site", "SITE.legalUpdated must be a past YYYY-MM-DD date");

// Registry sanity
for (const [id, g] of Object.entries(GROUPS)) {
  // The core factors sum to 100; optional factors add weight only once evidenced, and a stand-in weight must name a factor of the same group.
  const sum = g.factors.filter((f) => !f.optional).reduce((s, f) => s + f.weight, 0);
  if (sum !== 100) err("rubrics", `group ${id} weights sum to ${sum}, expected 100`);
  for (const f of g.factors) {
    if (f.optional && f.weightWithout) err("rubrics", `group ${id}: ${f.key} cannot be both optional and a stand-in`);
    if (f.weightWithout && !g.factors.some((o) => o.key === f.weightWithout!.key && !o.optional)) err("rubrics", `group ${id}: ${f.key} stands in for a factor that is not a core factor of the group`);
  }
  for (const f of g.factors) if (!FACTORS[f.key]) err("rubrics", `group ${id} references unknown factor ${f.key}`);
}

// Every phone file must be registered in index.ts
const here = dirname(fileURLToPath(import.meta.url));
const phoneDir = join(here, "..", "data", "phones");
const files = readdirSync(phoneDir).filter((f) => f.endsWith(".ts") && f !== "index.ts" && !f.startsWith("_"));
const slugs = new Set<string>();
for (const f of files) {
  const slug = f.replace(/\.ts$/, "");
  if (!phones.some((p) => p.identity.slug === slug)) err("index", `${f} is not registered in data/phones/index.ts`);
}

/** Factors that may be marked "Confirmed absent" (yes/no features: the rubric defines an `absent` measure). */
/** Factors that only ever add weight when evidenced (optional in every group that lists them). */
const OPTIONAL_ONLY = new Set(FACTOR_KEYS.filter((k) => Object.values(GROUPS).flatMap((g) => g.factors).filter((f) => f.key === k).every((f) => f.optional === true) && Object.values(GROUPS).some((g) => g.factors.some((f) => f.key === k))));
/** A figure outside these bounds is a typo or a unit mistake, not a phone: refuse it rather than score it. */
const PLAUSIBLE: Partial<Record<(typeof FACTOR_KEYS)[number], [number, number]>> = { "display-peak-brightness": [200, 12000] };
const ABSENT_KEYS = FACTOR_KEYS.filter((k) => FACTORS[k].absent !== undefined);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Is `publisher` the phone's own maker? Sub-brands publish on the parent's site (Redmi on Xiaomi, Moto on Motorola). */
const MAKER_ALIASES: Record<string, string[]> = { redmi: ["xiaomi"], poco: ["xiaomi"], moto: ["motorola"], motorola: ["moto"] };
function sameMaker(publisher: string, brand: string): boolean {
  const pub = norm(publisher);
  return [brand, ...(MAKER_ALIASES[norm(brand)] ?? [])].some((b) => pub.includes(norm(b)));
}

function checkPhone(p: PhoneData) {
  const id = p.identity?.slug ?? "unknown";
  if (slugs.has(id)) err(id, "duplicate slug");
  slugs.add(id);
  if (!/^[a-z0-9-]+$/.test(id)) err(id, "slug must be lowercase letters, digits and hyphens");
  if ("score" in (p as object) || JSON.stringify(p).includes('"score"')) err(id, "phone data must not contain hand-typed scores");

  // identity
  for (const k of ["brand", "model", "announced", "released", "displaySize", "weight"] as const)
    if (!filled(p.identity[k])) err(id, `identity.${k} is empty`);
  if (!DATE.test(p.identity.released)) err(id, "identity.released must be YYYY-MM or YYYY-MM-DD");
  else if (p.identity.released > today) err(id, `released ${p.identity.released} is in the future — only released phones are allowed`);

  // sources
  const sourceIds = new Set<string>();
  for (const s of p.sources) {
    if (sourceIds.has(s.id)) err(id, `duplicate source id ${s.id}`);
    sourceIds.add(s.id);
    if (!filled(s.name) || !filled(s.publisher)) err(id, `source ${s.id} missing name/publisher`);
    if (!MONTH.test(s.accessed)) err(id, `source ${s.id} accessed must be YYYY-MM`);
    if (s.status === "verified" && !(s.url && /^https:\/\//.test(s.url))) err(id, `source ${s.id} is verified but has no https URL`);
    if (s.status === "unavailable" && !filled(s.note)) err(id, `source ${s.id} is unavailable but has no note explaining why`);
  }
  const needSource = (sid: string | null, where: string) => {
    if (sid !== null && !sourceIds.has(sid)) err(id, `${where} references unknown source ${sid}`);
  };
  needSource(p.identity.releaseSourceId, "identity.releaseSourceId");
  if (!p.identity.releaseSourceId) err(id, "identity.releaseSourceId is required");

  // pricing
  if (!filled(p.pricing.display) || !filled(p.pricing.note)) err(id, "pricing.display and pricing.note are required");
  if (p.pricing.launchPriceUSD === null && !/varies by market/i.test(p.pricing.display))
    err(id, 'pricing.display must say "Price varies by market" when there is no USD launch price');
  if (p.pricing.launchPriceUSD !== null) {
    if (!p.pricing.sourceId) err(id, "a USD launch price needs pricing.sourceId");
    const lp = p.factors["launch-price-usd"];
    if (!lp || lp.measure !== p.pricing.launchPriceUSD) err(id, "factors.launch-price-usd must match pricing.launchPriceUSD");
  }
  const cv = p.pricing.converted;
  if (cv) {
    if (p.pricing.launchPriceUSD === null) err(id, "pricing.converted needs launchPriceUSD");
    else if (Math.abs(Math.round(cv.amount / cv.perUSD) - p.pricing.launchPriceUSD) > 1)
      err(id, `pricing.converted: ${cv.amount} ${cv.currency} at ${cv.perUSD}/USD is $${Math.round(cv.amount / cv.perUSD)}, not $${p.pricing.launchPriceUSD}`);
    if (!/convert/i.test(p.pricing.display)) err(id, 'pricing.display must say the price is converted');
    if (!DATE.test(cv.asOf)) err(id, "pricing.converted.asOf must be YYYY-MM or YYYY-MM-DD");
    if (!/convert/i.test(p.factors["launch-price-usd"]?.value ?? "")) err(id, "factors.launch-price-usd value must say the price is converted");
  }
  needSource(p.pricing.sourceId, "pricing");

  // regional
  for (const r of ["us", "europe", "middleEast", "asia"] as const)
    for (const k of ["sim", "bands", "charging", "availability"] as const)
      if (!filled(p.regional?.[r]?.[k])) err(id, `regional.${r}.${k} is empty`);

  // specs
  if (p.specs.length < 10) err(id, `only ${p.specs.length} spec rows`);
  for (const s of p.specs) {
    if (!filled(s.label) || !filled(s.value) || !filled(s.group)) err(id, `spec row incomplete: ${JSON.stringify(s)}`);
    needSource(s.sourceId, `spec "${s.label}"`);
  }

  // factors
  for (const [key, f] of Object.entries(p.factors)) {
    const where = `factor ${key}`;
    if (!(FACTOR_KEYS as readonly string[]).includes(key)) { err(id, `${where} is not a known factor key`); continue; }
    if (!f) continue;
    if (!(EVIDENCE_TYPES as readonly string[]).includes(f.evidence)) err(id, `${where} has invalid evidence type "${f.evidence}"`);
    if (!filled(f.value)) err(id, `${where} has no display value`);
    const expected =
      f.evidence === "Official specification" || f.evidence === "Manufacturer claim" ? "manufacturer"
      : f.evidence === "Independent measurement" || f.evidence === "Independent report" ? "independent"
      : f.evidence === "Basis analysis" ? "basis" : f.evidence === "Confirmed absent" ? "manufacturer" : "none";
    if (f.reportedBy !== expected) err(id, `${where}: evidence "${f.evidence}" must have reportedBy "${expected}", got "${f.reportedBy}"`);
    if (f.evidence === "Data pending") {
      if (f.measure !== null) err(id, `${where} is Data pending but has a measure`);
    } else {
      if (!f.sourceId) err(id, `${where} has evidence but no source`);
      needSource(f.sourceId, where);
      if (!f.date || !DATE.test(f.date)) err(id, `${where} needs a date (YYYY-MM or YYYY-MM-DD)`);
      // A relative factor (price) is rated against the whole catalogue by lib/scoring.ts; here it must still be a real, positive number.
      if (FACTORS[key as keyof typeof FACTORS].rubric.kind === "relative") {
        if (typeof f.measure !== "number" || !(f.measure > 0)) err(id, `${where} measure ${JSON.stringify(f.measure)} must be a positive number`);
      } else if (rateFactor(FACTORS[key as keyof typeof FACTORS], f.measure) === null) err(id, `${where} measure ${JSON.stringify(f.measure)} cannot be rated by its rubric`);
      const range = PLAUSIBLE[key as (typeof FACTOR_KEYS)[number]];
      if (range && typeof f.measure === "number" && (f.measure < range[0] || f.measure > range[1])) err(id, `${where}: ${f.measure} is outside the plausible range ${range[0]}–${range[1]}`);
      if (key === "display-peak-brightness" && f.evidence !== "Official specification" && f.evidence !== "Manufacturer claim" && f.evidence !== "Independent measurement")
        err(id, `${where}: a peak brightness figure is a spec, a claim or a measurement, not "${f.evidence}"`);
      if (f.evidence === "Independent report" && key !== "main-sensor-size")
        err(id, `${where}: "Independent report" is only allowed for main-sensor-size (a sensor named in a full review)`);
      if (f.evidence === "Independent measurement" || f.evidence === "Independent report") {
        const src = p.sources.find((s) => s.id === f.sourceId);
        if (src && src.publisher.toLowerCase().includes(p.identity.brand.toLowerCase()))
          err(id, `${where} is labelled independent but its source is published by ${p.identity.brand}`);
      }
    }
    if (f.evidence === "Confirmed absent") {
      const def = FACTORS[key as keyof typeof FACTORS];
      const src = p.sources.find((s) => s.id === f.sourceId);
      if (def.absent === undefined)
        err(id, `${where}: "Confirmed absent" is only allowed for yes/no features (${ABSENT_KEYS.join(", ")}), never for a measurement`);
      else if (f.measure !== def.absent) err(id, `${where}: "Confirmed absent" must score the rubric's own "none" value ${JSON.stringify(def.absent)}, got ${JSON.stringify(f.measure)}`);
      if (!src || src.status !== "verified" || !src.url) err(id, `${where}: "Confirmed absent" needs a verified source page that was actually opened`);
      else if (!sameMaker(src.publisher, p.identity.brand))
        err(id, `${where}: "Confirmed absent" must cite the official spec sheet, but its source is published by ${src.publisher}`);
      if (!f.date || !/^\d{4}-\d{2}-\d{2}$/.test(f.date) || f.date > today) err(id, `${where}: "Confirmed absent" needs the full date (YYYY-MM-DD) the spec sheet was checked`);
      if (!filled(f.note)) err(id, `${where}: "Confirmed absent" needs a note saying which section of the spec sheet was read and that the feature is not in it`);
    }
    for (const v of f.variants ?? []) {
      needSource(v.sourceId, `${where} variant`);
      if (!filled(f.note)) err(id, `${where} has variants but no note saying which figure is scored`);
    }
  }
  // Extra (optional) factors that no group needs yet are not nagged about on every phone: they count once evidenced.
  for (const key of FACTOR_KEYS) if (!p.factors[key] && !OPTIONAL_ONLY.has(key)) warn(id, `factor ${key} has no entry (treated as Data pending)`);

  // use cases and verdict
  for (const c of CATEGORY_IDS) {
    const u = p.useCases?.[c];
    if (!u) { err(id, `useCases.${c} missing`); continue; }
    if (!filled(u.summary) || !filled(u.limitations)) err(id, `useCases.${c} needs summary and limitations`);
    for (const k of ["spec", "hardware", "capability", "benefit", "bestFor"] as const) if (!filled(u.chain[k])) err(id, `useCases.${c}.chain.${k} empty`);
    if (u.scenarios.length < 2) err(id, `useCases.${c} needs at least 2 scenarios`);
  }
  if (p.strengths.length < 2 || p.weaknesses.length < 2) err(id, "need at least 2 strengths and 2 weaknesses");
  for (const [k, v] of Object.entries(p.verdict)) {
    if (Array.isArray(v) ? v.length === 0 || !v.every(filled) : !filled(v)) err(id, `verdict.${k} empty`);
  }
  const lasts = p.factors["independent-endurance"];
  const lastsRating = lasts && lasts.evidence !== "Data pending" ? (scorePhone(p).groups.battery.factors.find((f) => f.key === "independent-endurance")?.rating ?? null) : null;
  if (lastsRating === null || lastsRating < BATTERY_PRAISE_MIN) {
    const b = p.useCases.battery;
    for (const text of [b.summary, ...Object.values(b.chain), ...p.strengths, p.verdict.headline, p.verdict.reasonToBuy, ...p.verdict.bestFor])
      if (BATTERY_PRAISE.test(text)) err(id, `praises the battery, but ${lastsRating === null ? "no independent test is on file" : `its test rates ${lastsRating.toFixed(1)}/10`}: "${text}"`);
  }
  if (!MONTH.test(p.analysisUpdated)) err(id, "analysisUpdated must be YYYY-MM");

  // scoring must run
  const s = scorePhone(p);
  for (const c of CATEGORY_IDS) {
    const g = s.groups[c];
    if (g.coverage < 100 && g.score !== null) {
      // fine: pending factors lower coverage
    }
    if (g.score === null) warn(id, `${c} has no evidenced factors yet`);
  }
}

for (const p of phones) checkPhone(p);

// ---------- Illustrations: every drawn fact needs a proof or an explicit "not verified" ----------
const OFFICIAL_HOST = /(^|\.)(samsung\.com|samsungmobilepress\.com|apple\.com|google\.com|blog\.google|mi\.com|oppo\.com|honor\.com|vivo\.com|realme\.com|oneplus\.com|oneplus\.in|nothing\.tech|motorola\.com|motorolanews\.com|tecno-mobile\.com|infinixmobility\.com)$/;
const num = (v: unknown, lo: number, hi: number) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
function checkIllustration(p: PhoneData) {
  const slug = p.identity.slug;
  const il = p.illustration;
  if (!il || il.verified === undefined) return err(slug, "illustration has no `verified` field (use proofs, or `verified: null` with a note)");
  if (!filled(il.note)) err(slug, "illustration.note is required: say what is and is not verified");
  if (!Number.isInteger(il.lenses) || il.lenses < 1 || il.lenses > 4) err(slug, "illustration.lenses must be 1 to 4");
  const proofOk = (field: string, pr: IllustrationProof | null | undefined, official: boolean) => {
    if (pr === null || pr === undefined) return;
    let host = "";
    try { const u = new URL(pr.url); host = u.hostname; if (u.protocol !== "https:") err(slug, `illustration.verified.${field} url must be https`); } catch { return err(slug, `illustration.verified.${field} url is invalid`); }
    if (!p.sources.some((s) => s.url === pr.url && s.status === "verified")) err(slug, `illustration.verified.${field} url must be one of the phone's verified sources: ${pr.url}`);
    if (official && !OFFICIAL_HOST.test(host)) err(slug, `illustration.verified.${field} must come from the brand's own site, not ${host}`);
    if (!DATE.test(pr.checked)) err(slug, `illustration.verified.${field}.checked must be YYYY-MM or YYYY-MM-DD`);
    else if (pr.checked.slice(0, 10) > today) err(slug, `illustration.verified.${field}.checked is in the future`);
    if (pr.method !== undefined && pr.method !== "text" && pr.method !== "visual") err(slug, `illustration.verified.${field}.method must be "text" or "visual"`);
    if (pr.method === "visual") {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(pr.checked)) err(slug, `illustration.verified.${field}: a visual check needs the full date (YYYY-MM-DD)`);
      if (!filled(pr.seen) || pr.seen!.trim().length < 25) err(slug, `illustration.verified.${field}: a visual check must say what was seen in \`seen\` (e.g. "three lenses in a vertical pill at top left, flash to the right of the bottom lens")`);
    } else if (pr.seen !== undefined && !filled(pr.seen)) err(slug, `illustration.verified.${field}.seen is empty`);
  };
  const v = il.verified;
  const parametric = !!(il.rear || il.front || il.body || il.cover);
  if (v === null) {
    if (il.colour || (il.camera ?? "generic") !== "generic" || il.dims || parametric) err(slug, "illustration is `verified: null`, so it must be neutral (generic camera, no colour name, no dims, no rear/front/body/cover)");
    return;
  }
  proofOk("lenses", v.lenses, true);
  proofOk("colour", v.colour, true);
  proofOk("layout", v.layout, true);
  proofOk("front", v.front, true);
  proofOk("body", v.body, true);
  proofOk("dims", v.dims, false);
  if (!v.lenses) err(slug, "illustration lens count needs a proof from the brand's rear-camera spec");
  if (il.rear && il.camera !== undefined) err(slug, "illustration: give either `rear` (parametric) or `camera` (preset), not both");
  if (!il.rear && il.camera === undefined) err(slug, "illustration needs `rear` or a `camera` preset (use \"generic\")");
  if (il.camera !== undefined && !(CAMERA_LAYOUTS as readonly string[]).includes(il.camera)) err(slug, `illustration.camera "${il.camera}" is not a known preset`);
  if (il.camera !== undefined && il.camera !== "generic" && !v.layout) err(slug, `illustration camera layout "${il.camera}" is drawn but not verified; use "generic" or add a proof`);
  if (il.rear) {
    if (!v.layout) err(slug, "illustration.rear is drawn but verified.layout is missing");
    else if (v.layout.method !== "visual") err(slug, "illustration.rear is a hand-placed layout, so verified.layout must be a visual check (method: \"visual\" with `seen`)");
    checkRear(slug, il.rear, il.lenses);
  }
  if (il.front) {
    if (!v.front) err(slug, "illustration.front is drawn but verified.front is missing");
    checkFront(slug, "front", il.front);
  } else if (v.front) err(slug, "illustration.verified.front is set but no `front` camera is drawn");
  const b = il.body;
  if (b) {
    if (!v.body) err(slug, "illustration.body is drawn but verified.body is missing");
    if (b.radius !== undefined && !num(b.radius, 0.02, 0.3)) err(slug, "illustration.body.radius must be 0.02 to 0.3 (fraction of the back's width)");
    if (b.bezel !== undefined && !num(b.bezel, 0.005, 0.12)) err(slug, "illustration.body.bezel must be 0.005 to 0.12");
    if (b.edge !== undefined && b.edge !== "flat" && b.edge !== "curved") err(slug, "illustration.body.edge must be flat or curved");
    if (b.finish !== undefined && !(BACK_FINISHES as readonly string[]).includes(b.finish)) err(slug, `illustration.body.finish must be one of ${BACK_FINISHES.join(", ")}`);
    for (const k of b.keys ?? []) {
      if (!(KEY_SIDES as readonly string[]).includes(k.side)) err(slug, "illustration.body.keys side must be left or right");
      if (!num(k.y, 0.05, 0.95) || !num(k.len, 0.01, 0.4)) err(slug, "illustration.body.keys y must be 0.05 to 0.95 and len 0.01 to 0.4");
    }
  } else if (v.body) err(slug, "illustration.verified.body is set but no `body` is drawn");
  if (il.cover) {
    if (il.form !== "fold" && il.form !== "flip") err(slug, "illustration.cover is only for form fold or flip");
    if (!v.layout) err(slug, "illustration.cover is drawn but verified.layout is missing");
    else if (v.layout.method !== "visual") err(slug, "illustration.cover is hand-placed, so verified.layout must be a visual check");
    const c = il.cover;
    if (![c.x, c.y, c.w, c.h].every((n) => num(n, 0, 1)) || c.x + c.w > 1.001 || c.y + c.h > 1.001 || c.w < 0.05 || c.h < 0.05) err(slug, "illustration.cover x, y, w, h must be fractions that stay inside the phone");
    if (c.face !== "back" && c.face !== "front") err(slug, "illustration.cover.face must be back or front");
    if (c.front) checkFront(slug, "cover.front", c.front);
  }
  if (il.colour && !v.colour) err(slug, "illustration.colour is named without a proof");
  if (!il.colour && v.colour) err(slug, "illustration.verified.colour is set but no colour name is given");
  if (il.dims && !v.dims) err(slug, "illustration.dims has no proof");
  const rows = p.specs.map((r) => r.value).join(" | ");
  for (const d of [il.dims, il.folded]) {
    if (!d) continue;
    for (const n of [d.h, d.w, d.d]) if (!rows.includes(String(n))) err(slug, `illustration dimension ${n} does not appear in the phone's spec rows`);
  }
  if ((il.form === "fold" || il.form === "flip") && il.dims && !il.folded) err(slug, "fold/flip illustration needs folded dimensions");
  if (v.colour && !v.layout && !il.note.toLowerCase().includes("layout")) warn(slug, "illustration note should mention the unverified camera layout");
}
function checkFront(slug: string, where: string, f: FrontCamera) {
  if (!(FRONT_STYLES as readonly string[]).includes(f.style)) err(slug, `illustration.${where}.style must be one of ${FRONT_STYLES.join(", ")}`);
  if (f.x !== undefined && !num(f.x, 0, 1)) err(slug, `illustration.${where}.x must be 0 to 1`);
  if (f.w !== undefined && !num(f.w, 0.01, 0.8)) err(slug, `illustration.${where}.w must be 0.01 to 0.8`);
  if (f.h !== undefined && !num(f.h, 0.01, 0.3)) err(slug, `illustration.${where}.h must be 0.01 to 0.3`);
}
function checkRear(slug: string, m: RearModule, lenses: number) {
  const at = "illustration.rear";
  if (!(MODULE_SHAPES as readonly string[]).includes(m.shape)) err(slug, `${at}.shape must be one of ${MODULE_SHAPES.join(", ")}`);
  if (!(MODULE_ANCHORS as readonly string[]).includes(m.anchor)) err(slug, `${at}.anchor must be one of ${MODULE_ANCHORS.join(", ")}`);
  if (!num(m.dx, -0.5, 0.5) || !num(m.dy, 0, 0.6)) err(slug, `${at}.dx must be -0.5 to 0.5 and dy 0 to 0.6`);
  if (!num(m.w, 0.05, 1.05) || !num(m.h, 0.03, 0.6)) err(slug, `${at}.w must be 0.05 to 1.05 and h 0.03 to 0.6`);
  if (m.radius !== undefined && !num(m.radius, 0, 0.5)) err(slug, `${at}.radius must be 0 to 0.5`);
  if (m.glass && ![m.glass.x, m.glass.y, m.glass.w, m.glass.h].every((n) => num(n, -0.1, 1.1))) err(slug, `${at}.glass values must be fractions of the module box`);
  if (!Array.isArray(m.lenses) || m.lenses.length !== lenses) err(slug, `${at}.lenses must list exactly ${lenses} lens(es), the same count as illustration.lenses and the official rear-camera spec`);
  for (const l of m.lenses ?? []) {
    if (!num(l.x, -0.5, 1.5) || !num(l.y, -0.5, 1.5)) err(slug, `${at}.lenses x and y must be -0.5 to 1.5 (fractions of the module box)`);
    if (!num(l.r, 0.02, 0.2)) err(slug, `${at}.lenses r must be 0.02 to 0.2 (fraction of the back's width)`);
    if (l.ring !== undefined && !(LENS_RINGS as readonly string[]).includes(l.ring)) err(slug, `${at}.lenses ring must be one of ${LENS_RINGS.join(", ")}`);
  }
  for (const e of m.extras ?? []) {
    if (!(EXTRA_KINDS as readonly string[]).includes(e.kind)) err(slug, `${at}.extras kind must be one of ${EXTRA_KINDS.join(", ")}`);
    if (!num(e.x, -0.5, 1.5) || !num(e.y, -0.5, 1.5) || (e.r !== undefined && !num(e.r, 0.005, 0.1))) err(slug, `${at}.extras x and y must be -0.5 to 1.5 and r 0.005 to 0.1`);
  }
}
for (const p of phones) checkIllustration(p);
// Unfinished drafts must never reach the site.
for (const p of phones) {
  const text = JSON.stringify(p);
  if (/\bTODO\b|YYYY-MM/.test(text)) err(p.identity.slug, "still contains TODO or placeholder dates — finish it or keep it as a _draft file");
}

// Featured comparisons (/vs/ pages): real phones, two different ones, each pair once.
{
  const slugs = new Set(phones.map((p) => p.identity.slug));
  const seen = new Set<string>();
  for (const s of START_PAIR) if (!slugs.has(s)) err("featured-pairs", `unknown starting phone ${s}`);
  for (const [a, b] of FEATURED_PAIRS) {
    for (const s of [a, b]) if (!slugs.has(s)) err("featured-pairs", `unknown phone ${s}`);
    if (a === b) err("featured-pairs", `${a} paired with itself`);
    const key = [a, b].sort().join("-vs-");
    if (seen.has(key)) err("featured-pairs", `${key} listed twice`);
    seen.add(key);
  }
}

// Predecessors: a real, earlier phone of the same brand on Basis, never itself, no loops.
for (const p of phones) {
  const pre = p.identity.predecessor;
  if (pre === undefined) continue;
  const old = phones.find((o) => o.identity.slug === pre);
  if (!old) err(p.identity.slug, `identity.predecessor "${pre}" is not a phone on Basis`);
  else {
    if (old.identity.brand !== p.identity.brand) err(p.identity.slug, `predecessor ${pre} is a different brand`);
    if (old.identity.released >= p.identity.released) err(p.identity.slug, `predecessor ${pre} was not released earlier`);
    if (old.identity.predecessor === p.identity.slug) err(p.identity.slug, `predecessor ${pre} points back at this phone`);
  }
}

// Local prices: official stores only — the phone's own brand's store — right currency for the market,
// real dates, known phones.
{
  const slugs = new Set(phones.map((p) => p.identity.slug));
  const brandOf = new Map(phones.map((p) => [p.identity.slug, p.identity.brand]));
  /** The page must be on the official store of the phone's own brand (an apple.com page can't price an Honor). */
  const ownStore = (slug: string, url: string) => OFFICIAL_STORES[brandOf.get(slug) ?? ""]?.some((re) => re.test(url)) ?? false;
  for (const src of PRICE_SOURCES) {
    if (!slugs.has(src.slug)) err("prices", `price source for unknown phone ${src.slug}`);
    if (!ownStore(src.slug, src.url)) err("prices", `${src.url} is not an approved official ${brandOf.get(src.slug) ?? ""} store`);
    if (!MARKETS[src.market]) err("prices", `${src.slug}: unknown market ${src.market}`);
    if (!src.match.trim() || !src.store.trim()) err("prices", `${src.slug} ${src.market}: price source needs a store name and a model name`);
  }
  // The Supabase prices function must read stores exactly as the build does.
  const shared = readFileSync(join(here, "..", "lib", "offers.ts"), "utf8");
  if (readFileSync(join(here, "..", "supabase", "functions", "prices", "_lib", "offers.ts"), "utf8") !== shared)
    err("prices", "supabase/functions/prices/_lib/offers.ts differs from lib/offers.ts — copy it and redeploy the prices function");
  // The price_history table only accepts the store addresses its newest url_check migration lists. A store
  // missing there makes Supabase reject the whole day's save (no prices were recorded from 28 Oct to 24 Nov 2026).
  const migDir = join(here, "..", "supabase", "migrations");
  const urlCheck = readdirSync(migDir)
    .filter((f) => f.endsWith(".sql"))
    .sort()
    .map((f) => readFileSync(join(migDir, f), "utf8"))
    .filter((s) => s.includes("price_history_url_check"))
    .pop();
  for (const [brand, re] of Object.entries(OFFICIAL_STORES).flatMap(([b, all]) => all.map((x) => [b, x] as const))) {
    const prefix = re.source.replace(/^\^/, "").replace(/\\/g, "");
    if (!urlCheck?.includes(`'${prefix}%'`))
      err("prices", `${brand} store (${prefix}) is missing from price_history_url_check — add a migration that allows it, apply it in Supabase`);
  }
  const alerts = readFileSync(join(here, "..", "lib", "alerts.ts"), "utf8");
  for (const fn of ["watch", "notify"])
    if (readFileSync(join(here, "..", "supabase", "functions", fn, "_lib", "alerts.ts"), "utf8") !== alerts)
      err("alerts", `supabase/functions/${fn}/_lib/alerts.ts differs from lib/alerts.ts — copy it and redeploy the ${fn} function`);
  for (const x of PRICE_HISTORY) {
    if (!slugs.has(x.slug)) err("price-history", `reading for unknown phone ${x.slug}`);
    if (!ownStore(x.slug, x.url)) err("price-history", `${x.url} is not an approved official ${brandOf.get(x.slug) ?? ""} store`);
    if (x.currency !== MARKETS[x.market]?.currency) err("price-history", `${x.slug} ${x.market}: currency ${x.currency} does not match the market`);
    if (!(x.price > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(x.checked) || x.checked > today) err("price-history", `${x.slug} ${x.market} ${x.checked}: bad reading`);
  }
  for (const x of PRICES) {
    if (!slugs.has(x.slug)) err("prices", `price for unknown phone ${x.slug}`);
    if (!PRICE_SOURCES.some((s) => s.url === x.url && s.slug === x.slug && s.market === x.market)) err("prices", `${x.slug} ${x.market}: price from a page not in data/price-sources.ts`);
    if (!ownStore(x.slug, x.url)) err("prices", `${x.url} is not an approved official ${brandOf.get(x.slug) ?? ""} store`);
    if (x.currency !== MARKETS[x.market].currency) err("prices", `${x.slug} ${x.market}: currency ${x.currency} does not match the market`);
    if (!(x.price > 0)) err("prices", `${x.slug} ${x.market}: price must be positive`);
    if (!x.variant && x.inStock) err("prices", `${x.slug} ${x.market}: a price in stock needs its memory size`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.checked) || x.checked > today) err("prices", `${x.slug} ${x.market}: bad check date ${x.checked}`);
  }
  for (const [c, r] of Object.entries(FX)) {
    if (!r || !(r.perUSD > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(r.asOf) || !/^https:\/\//.test(r.url)) err("fx", `${c}: incomplete rate`);
    else if (c in PEGS && Math.abs(r.perUSD - PEGS[c]) > 0.05) err("fx", `${c} ${r.perUSD} is far from the ${PEGS[c]} peg`);
  }
}

// Seller links (data/sellers.ts): link only, never a price, only listed retailers on their own country's store.
{
  const slugs = new Set(phones.map((p) => p.identity.slug));
  const seen = new Set<string>();
  for (const x of SELLER_LINKS) {
    if (!slugs.has(x.slug)) err("sellers", `link for unknown phone ${x.slug}`);
    if (!(x.country in COUNTRIES)) err("sellers", `${x.slug}: unknown country ${x.country}`);
    const rule = SELLER_URL[x.seller]?.[x.country];
    if (!rule) err("sellers", `${x.slug}: ${x.seller} is not approved for ${x.country}`);
    else if (!rule.test(x.url)) err("sellers", `${x.slug} ${x.country}: ${x.url} is not a clean ${x.seller} product page for that country (no parameters, no search pages)`);
    if (!x.store.trim() || !x.variant.trim()) err("sellers", `${x.slug} ${x.country}: needs a store name and the confirmed configuration`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.checked) || x.checked > today) err("sellers", `${x.slug} ${x.country}: bad check date ${x.checked}`);
    const key = `${x.slug}|${x.country}|${x.seller}|${x.variant}`;
    if (seen.has(key)) err("sellers", `duplicate link ${key}`);
    seen.add(key);
  }
}

// Availability (data/availability.ts): shape, sources, and agreement with the tracked official-store pages.
for (const m of checkAvailability(AVAILABILITY, phones.map((p) => p.identity.slug), PRICE_SOURCES, today)) err("availability", m);

// Local buying card (data/warranty.ts, data/local-buy.ts): official pages only, dated, well-formed.
for (const m of checkWarranty(WARRANTY, [...new Set(phones.map((p) => p.identity.brand))], today)) err("warranty", m);
for (const m of checkLocalBuy(LOCAL_BUY, Object.fromEntries(phones.map((p) => [p.identity.slug, p.identity.brand])), today)) err("local-buy", m);
// EU energy label (data/eu-label.ts): EPREL records only, manufacturer-declared, display only.
for (const m of checkEuLabel(EU_LABELS, phones.map((p) => p.identity.slug), today)) err("eu-label", m);
// Easy picks (data/easy-modes.ts): official help pages only, dated.
for (const m of checkEasyModes(EASY_MODES, [...new Set(phones.map((p) => p.identity.brand))], today, phones.map((p) => p.identity.slug))) err("easy-modes", m);

// glossary
for (const g of glossary) {
  if (!filled(g.term) || !filled(g.definition) || !filled(g.whyYouCare)) err("glossary", `entry ${g.id} incomplete`);
}

// explainers (/learn/): every link must resolve, and each factor is explained on exactly one page
{
  const slugs = new Set<string>();
  const covered = new Map<string, string>();
  for (const e of explainers) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e.slug)) err("explainers", `${e.slug}: slug must be lowercase words joined by hyphens`);
    if (slugs.has(e.slug)) err("explainers", `${e.slug}: duplicate slug`);
    slugs.add(e.slug);
    if (!(e.group in GROUPS)) err("explainers", `${e.slug}: unknown group ${e.group}`);
    if (!e.factors.length) err("explainers", `${e.slug}: no factors`);
    for (const k of e.factors) {
      if (!(k in FACTORS)) err("explainers", `${e.slug}: unknown factor ${k}`);
      else if (covered.has(k)) err("explainers", `${e.slug}: factor ${k} is already explained by ${covered.get(k)}`);
      else covered.set(k, e.slug);
    }
    for (const id of e.glossary) if (!glossaryById[id]) err("explainers", `${e.slug}: unknown glossary term ${id}`);
    for (const [where, s] of explainerTexts(e)) if (!filled(s)) err("explainers", `${where} is empty`);
    if (!e.plain.length || !e.enthusiast.length) err("explainers", `${e.slug}: needs plain and enthusiast text`);
  }
  for (const e of explainers) for (const r of e.related) if (!slugs.has(r) || r === e.slug) err("explainers", `${e.slug}: bad related explainer ${r}`);
}

for (const w of warnings) console.log(w);
if (errors.length) {
  for (const e of errors) console.error(e);
  console.error(`\nValidation failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`\nValidation passed: ${phones.length} phone(s), ${glossary.length} glossary terms, ${warnings.length} warning(s).`);
