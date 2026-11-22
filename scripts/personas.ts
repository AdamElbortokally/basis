// Synthetic customers for Find my phone. About thirty people describe what they want in their own words (English,
// Egyptian Arabic, Gulf Arabic and Modern Standard Arabic), plus one slider-only run per priority and groups of
// near-identical wordings. Each runs end to end on the real catalogue exactly as the page does:
//   understand(text, locale) → matchPhones(phones, selection, filters, locale) → answerText(...)
// on the same phone list the page loads (/data/matcher.json, or matcher-ar.json with the Arabic factor values), so what
// this prints is what a visitor reads. Report-only: not part of the build, changes nothing.
//
//   npm run personas                      per-run detail and the summary
//   npm run personas -- --quiet           the summary only
//   npm run personas -- --json out.json   also writes every run as JSON (docs/reports/2026-11-personas.md is built from it)
import { writeFileSync } from "node:fs";
import { phones } from "../data/phones/index.ts";
import { answerText, fullName } from "../lib/explain.ts";
import { matchPhones, type MatchFilters, type Selection } from "../lib/matcher.ts";
import { matcherPhonesFor } from "../lib/phones.ts";
import { scorePhone, valueModel } from "../lib/scoring.ts";
import { understand } from "../lib/understand.ts";
import type { PriorityId } from "../lib/types.ts";
import { PRIORITY_IDS } from "../lib/types.ts";

export interface Persona {
  id: string;
  /** Who this customer is, in a few words. */
  who: string;
  /** What they type in the box. Absent for a slider-only run. */
  text?: string;
  locale?: "en" | "ar";
  dialect?: "egyptian" | "gulf" | "msa";
  /** Slider-only run: the priorities as set by hand, with no text and no filters. */
  sliders?: Selection;
  /** Runs that state the same need in English and Arabic share a pair key. */
  pair?: string;
}

export const PERSONAS: Persona[] = [
  // Who they are, in English.
  { id: "student-egp", who: "University student, Egyptian-pound budget", text: "I'm a university student, I need a phone for studying and social media, under 15000 EGP", pair: "student" },
  { id: "gamer", who: "Mobile gamer", text: "I play PUBG and Genshin every day, I need a phone that doesn't lag or overheat", pair: "gamer" },
  { id: "traveller", who: "Frequent traveller", text: "I travel a lot for work and need eSIM, dual SIM and a battery that lasts the whole trip", pair: "travel" },
  { id: "photographer", who: "Photographer", text: "Photography is my hobby: I want the best camera for zoom and night shots" },
  { id: "parent-child", who: "Parent buying a child's first phone", text: "A first phone for my 12 year old daughter, not too expensive and tough" },
  { id: "senior", who: "Senior wanting simple and a big screen", text: "A simple phone for my grandmother with a big screen and big text, the battery must last", pair: "senior" },
  { id: "budget-eg-15k", who: "Budget buyer in Egypt (15,000 EGP)", text: "best phone under 15,000 EGP" },
  { id: "budget-eg-25k", who: "Budget buyer in Egypt (25,000 EGP)", text: "good camera and good battery, 25,000 pounds max", pair: "eg-25k" },
  { id: "budget-sa-1500", who: "Budget buyer in Saudi Arabia (1,500 SAR)", text: "best phone for around 1500 riyals" },
  { id: "creator", who: "TikTok and video creator", text: "I make TikToks and Instagram reels every day, I need great video and a good selfie camera" },
  { id: "work", who: "Work and productivity", text: "For work: email, Excel and Teams calls all day, and I want updates for years" },
  { id: "outdoor", who: "Outdoor worker (water resistance)", text: "I work outdoors on construction sites, it needs to be waterproof and survive dust and rain", pair: "outdoor" },
  { id: "compact", who: "Compact-phone seeker", text: "I want a small phone I can use with one hand", pair: "compact" },
  { id: "iphone-switcher", who: "iPhone switcher", text: "Switching from iPhone to Android, I mostly take photos" },
  { id: "samsung-loyal", who: "Samsung loyalist", text: "I've always had Samsung, what's the best Galaxy right now?" },
  { id: "no-limit", who: "No limit, best overall", text: "Money is no object, give me the best phone overall" },
  { id: "backup", who: "Backup phone", text: "Just a cheap backup phone for calls and WhatsApp" },
  { id: "battery-anxiety", who: "Battery anxiety", text: "My phone always dies before the evening and I carry a power bank everywhere" },
  { id: "spec-quoter", who: "Someone quoting specs", text: "120Hz and 5000mAh" },
  { id: "spec-quoter-2", who: "Someone quoting specs (longer)", text: "at least 8GB RAM, 256GB storage and 45W charging" },
  { id: "vague", who: "A vague ask", text: "a good phone" },
  { id: "contradiction", who: "Contradiction: cheapest and best camera", text: "the cheapest phone with the best camera" },
  { id: "contradiction-2", who: "Contradiction: flagship camera on a small budget", text: "flagship camera under $300" },
  // The same needs in Arabic.
  { id: "eg-camera-battery", who: "Egyptian Arabic: camera and battery, 20,000 EGP", locale: "ar", dialect: "egyptian", text: "عايز موبايل كويس للتصوير والبطارية تقعد، ميزانيتي 20 ألف جنيه" },
  { id: "eg-25k", who: "Egyptian Arabic: the 25,000 EGP buyer", locale: "ar", dialect: "egyptian", text: "كاميرا كويسة وبطارية كويسة، 25 ألف جنيه بالكتير", pair: "eg-25k" },
  { id: "eg-student", who: "Egyptian Arabic: the student", locale: "ar", dialect: "egyptian", text: "أنا طالب في الجامعة ومحتاج موبايل للمذاكرة والسوشيال، تحت 15 ألف جنيه", pair: "student" },
  { id: "eg-gamer", who: "Egyptian Arabic: the gamer", locale: "ar", dialect: "egyptian", text: "بلعب ببجي كل يوم ومحتاج موبايل ميهنجش وميسخنش", pair: "gamer" },
  { id: "eg-senior", who: "Egyptian Arabic: phone for grandma", locale: "ar", dialect: "egyptian", text: "موبايل سهل لجدتي بشاشة كبيرة وخط كبير والبطارية تعيش", pair: "senior" },
  { id: "eg-mum", who: "Egyptian Arabic: phone for mum", locale: "ar", dialect: "egyptian", text: "موبايل لماما" },
  { id: "eg-outdoor", who: "Egyptian Arabic: the outdoor worker", locale: "ar", dialect: "egyptian", text: "بشتغل في الموقع طول اليوم وعايزه ضد المية والتراب", pair: "outdoor" },
  { id: "gulf-camera-battery", who: "Gulf Arabic: camera and battery, 2,000 SAR", locale: "ar", dialect: "gulf", text: "ابي جوال كاميرته قوية وبطاريته تطول، ميزانيتي 2000 ريال", pair: "camera-battery-sar" },
  { id: "gulf-compact", who: "Gulf Arabic: a small phone", locale: "ar", dialect: "gulf", text: "ابغى جوال صغير يجي في اليد", pair: "compact" },
  { id: "gulf-gamer", who: "Gulf Arabic: the gamer", locale: "ar", dialect: "gulf", text: "ابغى جوال للألعاب ما يعلق ولا يسخن، العب ببجي وايد" },
  { id: "msa-camera-battery", who: "MSA: camera and battery, 2,000 SAR", locale: "ar", dialect: "msa", text: "أريد هاتفًا بكاميرا ممتازة وبطارية تدوم طويلًا بسعر أقل من 2000 ريال", pair: "camera-battery-sar" },
  { id: "msa-travel", who: "MSA: the traveller", locale: "ar", dialect: "msa", text: "أسافر كثيرًا وأحتاج شريحة إلكترونية وشريحتين", pair: "travel" },
  { id: "en-camera-battery-sar", who: "English: camera and battery, 2,000 SAR", text: "great camera and a long-lasting battery under 2000 riyals", pair: "camera-battery-sar" },
];

/** One run per priority, set by hand to "Most important" with nothing typed. */
export const SLIDERS: Persona[] = [
  ...PRIORITY_IDS.map((id): Persona => ({ id: `slider-${id}`, who: `Slider only: ${id}`, sliders: { [id]: 3 } })),
  { id: "slider-all-rounder", who: "Slider only: the five use cases equal", sliders: { photography: 2, video: 2, gaming: 2, battery: 2, productivity: 2 } },
];

/** Near-identical wordings of one need: the answer should not change with the phrasing. */
export const VARIANTS: { group: string; texts: string[]; locale?: "en" | "ar" }[] = [
  { group: "camera-500", texts: ["best camera under $500", "best camera below 500 dollars", "great camera, under $500", "camera under $500", "good camera under $500"] },
  { group: "battery", texts: ["good battery", "great battery", "battery life", "long battery life", "a battery that lasts"] },
  { group: "gaming", texts: ["gaming phone", "phone for gaming", "I game a lot", "mostly gaming", "I play games"] },
  { group: "egp-25k", texts: ["best phone under 25000 EGP", "best phone under 25,000 pounds", "best phone under 25k EGP", "best phone, budget 25000 EGP", "best phone up to 25,000 LE"] },
  { group: "photo-video", texts: ["photos and videos", "photos and video", "camera and video", "pictures and videos"] },
  { group: "egp-near-edge", texts: ["good camera under 25000 EGP", "good camera under 25200 EGP", "good camera under 25500 EGP"] },
  { group: "ar-camera", locale: "ar", texts: ["أحسن كاميرا", "أفضل كاميرا", "احسن كاميرا", "كاميرا ممتازة", "كاميرا قوية"] },
];

type State = "solid" | "thin" | "provisional" | "none";
const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

const STOP = new Set(
  (
    "i i'm im me my a an the and or to for of in on at with it is it's its that this be am are was need want wants would like " +
    "phone phones mobile one just also so some any very really please give get have has had can can't do does what's what which right now " +
    "who whose 12 year old" +
    " عايز عايزه عاوز ابي ابغى أريد اريد محتاج أحتاج احتاج موبايل جوال هاتف هاتفا تليفون و في من على مع عن ال يا أنا انا لي ده دي"
  ).split(" "),
);

export interface PersonaRun {
  id: string;
  who: string;
  locale: "en" | "ar";
  dialect?: string;
  text: string | null;
  pair?: string;
  group?: string;
  understood: { selection: Selection; filters: MatchFilters; notes: string[]; ask: string[]; empty: boolean };
  ignoredWords: string[];
  ranked: number;
  top: {
    slug: string;
    name: string;
    fit: number;
    dataCoverage: number;
    complete: boolean;
    tied: boolean;
    overall: number | null;
    price: { usd: number; source: string } | null;
    budget: { against: string; price: number; currency: string; usd: number; store?: string } | null;
    areas: { id: PriorityId; weight: number; shown: number | null; counted: number; coverage: number; state: State }[];
  }[];
  seen: { label: string; headline: string; notes: string[]; reasons: string[]; tradeOff: string | null; unscored: string | null } | null;
  noEvidence: boolean;
  leftOut: { total: number; byKind: Record<string, number>; noPrice: string[] };
  budget: null | { currency: string; amount: number; usd: number; rankedLocalStore: number; rankedLaunch: number; rankedConvertedLaunch: number; rankedOfficialStore: number; leftNoPrice: number; leftOverBudget: number };
  /** Top phone has a thin or provisional area among the chosen ones. */
  topRestsOnWeak: boolean;
  /** The winner when every thin or provisional area tells nothing (counted at the market median for everyone); null in "cheapest" mode. */
  neutralWinner: string | null;
  budgetViolations: string[];
}

/** The phone list each page language loads (the Arabic one carries translated factor values; scores are identical). */
const CATALOGUE = { en: matcherPhonesFor("en"), ar: matcherPhonesFor("ar") };

function stateOf(slug: string, id: PriorityId): State {
  const g = scorePhone(phones.find((p) => p.identity.slug === slug)!).groups[id];
  return g.score === null ? "none" : g.provisional ? "provisional" : g.thin ? "thin" : "solid";
}

export function runPersona(p: Persona & { group?: string }): PersonaRun {
  const locale = p.locale ?? "en";
  const list = CATALOGUE[locale];
  const u = p.text !== undefined ? understand(p.text, locale) : { selection: p.sliders ?? {}, filters: {}, triggers: {}, notes: [], ask: [], empty: false };
  // As on the page: when nothing is understood, the box asks "What will you use it for most?" and nothing is ranked.
  const res = u.empty ? { ...matchPhones(list, {}, {}, locale), ranked: [], top: null, heldBack: [] } : matchPhones(list, u.selection, u.filters, locale);
  const text = res.noEvidence || u.empty ? null : answerText(res, u.selection, u.filters, u.triggers, locale, list);
  const medians = valueModel().medians;
  const chosen = (Object.entries(u.selection) as [PriorityId, number][]).filter(([, w]) => w > 0);
  // Counterfactual: thin and provisional areas count as the market median for everyone (they tell nothing apart).
  let neutralWinner: string | null = null;
  if (!u.filters.cheapest && res.ranked.length) {
    const neutral = res.ranked.map((r) => {
      const used = r.lines.filter((l) => !res.unscored.includes(l.id));
      const w = used.reduce((t, l) => t + l.weight, 0) || 1;
      const sum = used.reduce((t, l) => {
        const s = stateOf(r.phone.identity.slug, l.id);
        return t + l.weight * (s === "solid" ? l.counted : s === "none" ? 0 : (medians[l.id] ?? l.counted));
      }, 0);
      return { slug: r.phone.identity.slug, fit: sum / w, exact: r.exactFit };
    });
    neutral.sort((a, b) => b.fit - a.fit || b.exact - a.exact);
    neutralWinner = neutral[0].slug;
  }
  // Budget respected: every ranked phone's checked price is within the budget.
  const violations: string[] = [];
  if (u.filters.maxPriceUSD != null)
    for (const r of res.ranked) {
      const b = r.budget;
      if (!b) violations.push(`${r.phone.identity.slug}: ranked with no price to check`);
      else if (b.against === "local-store" && u.filters.budgetLocal && b.price > u.filters.budgetLocal.amount) violations.push(`${r.phone.identity.slug}: ${b.price} ${b.currency}`);
      else if (b.against !== "local-store" && b.usd > u.filters.maxPriceUSD + 1e-9) violations.push(`${r.phone.identity.slug}: $${round(b.usd, 0)}`);
    }
  const byKind: Record<string, number> = {};
  for (const f of res.filteredOut) byKind[f.kind] = (byKind[f.kind] ?? 0) + 1;
  const notes = u.notes.map((n) => n.text);
  // A word is "not used" when it is not quoted back in any note and, typed on its own, means nothing to the reader
  // (understand(word) is empty and explains nothing). A rough check: it flags words, it does not judge them.
  const quoted = notes.join(" ").toLowerCase();
  const meansSomething = (w: string) => {
    const alone = understand(w, locale);
    return !alone.empty || alone.notes.length > 0;
  };
  const ignoredWords =
    p.text === undefined
      ? []
      : [...new Set(p.text.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}\p{N}'$]+/u))].filter(
          (w) => w.length > 1 && !STOP.has(w) && !/^\d/.test(w) && !quoted.includes(w) && !meansSomething(w),
        );
  // As on the card: the best match first (never one resting on a provisional score), then the rest in fit order.
  const shownOrder = res.top ? [res.top, ...res.ranked.filter((r) => r !== res.top)] : res.ranked;
  const top = shownOrder.slice(0, 3).map((r) => ({
    slug: r.phone.identity.slug,
    name: fullName(r.phone),
    fit: r.fit,
    dataCoverage: r.dataCoverage,
    complete: r.complete,
    tied: r.tied,
    overall: scorePhone(r.phone).overall,
    price: r.price ? { usd: round(r.price.usd, 0), source: r.price.source } : null,
    budget: r.budget ? { ...r.budget, price: round(r.budget.price, 0), usd: round(r.budget.usd, 0) } : null,
    areas: r.lines.map((l) => ({
      id: l.id,
      weight: l.weight,
      shown: scorePhone(r.phone).groups[l.id].score,
      counted: round(l.counted, 2),
      coverage: l.coverage,
      state: stateOf(r.phone.identity.slug, l.id),
    })),
  }));
  const best = res.top;
  return {
    id: p.id,
    who: p.who,
    locale,
    ...(p.dialect ? { dialect: p.dialect } : {}),
    text: p.text ?? null,
    ...(p.pair ? { pair: p.pair } : {}),
    ...(p.group ? { group: p.group } : {}),
    understood: { selection: u.selection, filters: u.filters, notes, ask: u.ask, empty: u.empty },
    ignoredWords,
    ranked: res.ranked.length,
    top,
    seen:
      text && best
        ? {
            label: text.label,
            headline: `${fullName(best.phone)} — ${best.fit}%${text.atItsPrice ? ` (${text.atItsPrice})` : ""}`,
            notes: text.notes.map((n) => n.text),
            reasons: text.reasons.map((r) => `${r.trigger ? `“${r.trigger}” → ` : ""}${r.name}: ${r.scoreText} — ${r.detail}`),
            tradeOff: text.tradeOff,
            unscored: text.unscored,
          }
        : null,
    noEvidence: res.noEvidence,
    leftOut: { total: res.filteredOut.length, byKind, noPrice: res.filteredOut.filter((f) => f.kind === "no-price").map((f) => f.phone.identity.slug) },
    budget:
      u.filters.maxPriceUSD != null
        ? {
            currency: u.filters.budgetLocal?.currency ?? "USD",
            amount: u.filters.budgetLocal?.amount ?? u.filters.maxPriceUSD,
            usd: u.filters.maxPriceUSD,
            rankedLocalStore: res.ranked.filter((r) => r.budget?.against === "local-store").length,
            rankedLaunch: res.ranked.filter((r) => r.budget?.against === "launch").length,
            rankedConvertedLaunch: res.ranked.filter((r) => r.budget?.against === "converted-launch").length,
            rankedOfficialStore: res.ranked.filter((r) => r.budget?.against === "official-store").length,
            leftNoPrice: byKind["no-price"] ?? 0,
            leftOverBudget: byKind["over-budget"] ?? 0,
          }
        : null,
    topRestsOnWeak: !!best && chosen.some(([id]) => ["thin", "provisional"].includes(stateOf(best.phone.identity.slug, id))),
    neutralWinner,
    budgetViolations: violations,
  };
}

/** The same request in another language or wording: what is compared. */
const shape = (r: PersonaRun) => ({
  selection: Object.fromEntries(Object.entries(r.understood.selection).filter(([, w]) => (w ?? 0) > 0).sort()),
  filters: Object.fromEntries(
    Object.entries(r.understood.filters)
      .filter(([k]) => ["maxPriceUSD", "brands", "excludeBrands", "minDisplayIn", "maxDisplayIn", "maxWeightG", "cheap", "cheapest", "waterproof"].includes(k))
      .sort(),
  ),
  top3: r.top.map((x) => x.slug),
});

export function summarise(runs: PersonaRun[], variants: PersonaRun[]) {
  const main = runs.filter((r) => r.top.length);
  const wins: Record<string, number> = {};
  const top3: Record<string, number> = {};
  for (const r of main) {
    wins[r.top[0].slug] = (wins[r.top[0].slug] ?? 0) + 1;
    for (const x of r.top) top3[x.slug] = (top3[x.slug] ?? 0) + 1;
  }
  const never = phones.map((p) => p.identity.slug).filter((s) => !top3[s]);
  const pairs: Record<string, PersonaRun[]> = {};
  for (const r of runs) if (r.pair) (pairs[r.pair] ??= []).push(r);
  const parity = Object.entries(pairs).map(([pair, rs]) => {
    const shapes = rs.map((r) => ({ id: r.id, ...shape(r) }));
    const same = (k: "selection" | "filters" | "top3") => shapes.every((s) => JSON.stringify(s[k]) === JSON.stringify(shapes[0][k]));
    return { pair, runs: shapes, sameSelection: same("selection"), sameFilters: same("filters"), sameTop3: same("top3"), sameWinner: shapes.every((s) => s.top3[0] === shapes[0].top3[0]) };
  });
  const groups: Record<string, PersonaRun[]> = {};
  for (const r of variants) (groups[r.group!] ??= []).push(r);
  const stability = Object.entries(groups).map(([group, rs]) => ({
    group,
    winners: [...new Set(rs.map((r) => r.top[0]?.slug ?? "(none)"))],
    runs: rs.map((r) => ({ text: r.text, selection: shape(r).selection, filters: shape(r).filters, winner: r.top[0]?.slug ?? "(none)", fit: r.top[0]?.fit ?? null, ranked: r.ranked })),
  }));
  return {
    runs: runs.length,
    wins: Object.fromEntries(Object.entries(wins).sort((a, b) => b[1] - a[1])),
    top3: Object.fromEntries(Object.entries(top3).sort((a, b) => b[1] - a[1])),
    neverInTop3: never,
    topRestsOnWeak: main.filter((r) => r.topRestsOnWeak).map((r) => r.id),
    decidedByWeakEvidence: main.filter((r) => r.neutralWinner && r.neutralWinner !== r.top[0].slug).map((r) => ({ id: r.id, winner: r.top[0].slug, neutral: r.neutralWinner })),
    budgetViolations: runs.flatMap((r) => r.budgetViolations.map((v) => `${r.id}: ${v}`)),
    budgets: runs.filter((r) => r.budget).map((r) => ({ id: r.id, ...r.budget!, ranked: r.ranked, winner: r.top[0]?.slug ?? null, fit: r.top[0]?.fit ?? null })),
    emptyOrUnclear: runs.filter((r) => r.text !== null && (r.understood.empty || !Object.keys(r.understood.selection).length)).map((r) => r.id),
    ignored: runs.filter((r) => r.ignoredWords.length).map((r) => ({ id: r.id, words: r.ignoredWords })),
    parity,
    stability,
  };
}

function print(r: PersonaRun) {
  const sel = Object.entries(r.understood.selection).map(([k, w]) => `${k} ${w}`).join(", ") || "(none)";
  const f = Object.entries(r.understood.filters).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(" ") || "(none)";
  console.log(`\n■ ${r.id} — ${r.who}${r.text ? `\n  says: ${r.text}` : ""}`);
  console.log(`  understood: ${sel} | filters: ${f}`);
  for (const n of r.understood.notes) console.log(`    · ${n}`);
  if (r.ignoredWords.length) console.log(`  not used: ${r.ignoredWords.join(", ")}`);
  if (r.understood.empty) console.log("  answer: nothing ranked; the box asks “Tell me a bit more. What will you use it for most?”");
  if (r.noEvidence) console.log("  answer: Basis can't rank phones for this yet");
  r.top.forEach((x, i) =>
    console.log(
      `  ${i + 1}. ${x.slug} ${x.fit}% (evidence ${x.dataCoverage}%${x.tied ? ", tied" : ""}) overall ${x.overall ?? "-"} ${x.price ? `$${x.price.usd}${x.price.source === "launch" ? "" : " store"}` : "no price"}${
        x.budget ? ` · budget checked against ${x.budget.against} ${x.budget.price} ${x.budget.currency}` : ""
      } | ${x.areas.map((a) => `${a.id} ${a.shown ?? "–"}${a.state === "solid" ? "" : `(${a.state})`}→${a.counted}`).join(", ")}`,
    ),
  );
  if (r.seen) {
    console.log(`  reads: [${r.seen.label}] ${r.seen.headline}`);
    for (const n of r.seen.notes) console.log(`    note: ${n}`);
    for (const x of r.seen.reasons) console.log(`    why: ${x}`);
    if (r.seen.tradeOff) console.log(`    trade-off: ${r.seen.tradeOff}`);
  }
  console.log(`  left out: ${r.leftOut.total} ${JSON.stringify(r.leftOut.byKind)}${r.leftOut.noPrice.length ? ` no price: ${r.leftOut.noPrice.join(", ")}` : ""}`);
  if (r.neutralWinner && r.top[0] && r.neutralWinner !== r.top[0].slug) console.log(`  ! with thin/provisional areas neutral the winner would be ${r.neutralWinner}`);
  if (r.budgetViolations.length) console.log(`  ✗ budget violated: ${r.budgetViolations.join("; ")}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const quiet = args.includes("--quiet");
  const jsonAt = args.indexOf("--json");
  const runs = [...PERSONAS, ...SLIDERS].map((p) => runPersona(p));
  const variants = VARIANTS.flatMap((v) => v.texts.map((text, i) => runPersona({ id: `${v.group}-${i + 1}`, who: `variant of ${v.group}`, text, locale: v.locale, group: v.group })));
  if (!quiet) for (const r of runs) print(r);
  const summary = summarise(runs, variants);
  console.log(`\n=== Summary: ${summary.runs} runs (${PERSONAS.length} personas, ${SLIDERS.length} slider-only), ${variants.length} wording variants ===`);
  console.log("wins:", JSON.stringify(summary.wins));
  console.log("in a top 3:", JSON.stringify(summary.top3));
  console.log(`never in a top 3 (${summary.neverInTop3.length}):`, summary.neverInTop3.join(", "));
  console.log(`top pick rests on a thin or provisional area (${summary.topRestsOnWeak.length}):`, summary.topRestsOnWeak.join(", "));
  console.log(`winner changes if thin/provisional areas tell nothing (${summary.decidedByWeakEvidence.length}):`, summary.decidedByWeakEvidence.map((d) => `${d.id} ${d.winner}→${d.neutral}`).join("; "));
  console.log(`budget violations: ${summary.budgetViolations.length}`, summary.budgetViolations.join("; "));
  for (const b of summary.budgets)
    console.log(`budget ${b.id}: ${b.amount} ${b.currency} (≈$${b.usd}) → ${b.ranked} ranked [local store ${b.rankedLocalStore}, US launch ${b.rankedLaunch}, converted launch ${b.rankedConvertedLaunch}, other store ${b.rankedOfficialStore}], left out for no price ${b.leftNoPrice}, over budget ${b.leftOverBudget}; #1 ${b.winner ?? "none"} ${b.fit ?? ""}%`);
  console.log(`not understood (no priority): ${summary.emptyOrUnclear.join(", ") || "none"}`);
  for (const i of summary.ignored) console.log(`not used in ${i.id}: ${i.words.join(", ")}`);
  for (const p of summary.parity)
    console.log(`parity ${p.pair}: selection ${p.sameSelection ? "same" : "DIFFERENT"}, filters ${p.sameFilters ? "same" : "DIFFERENT"}, winner ${p.sameWinner ? "same" : "DIFFERENT"} — ${p.runs.map((r) => `${r.id}: ${JSON.stringify(r.selection)} ${JSON.stringify(r.filters)} → ${r.top3[0] ?? "none"}`).join(" | ")}`);
  for (const s of summary.stability)
    console.log(`stability ${s.group}: ${s.winners.length} winner(s) ${s.winners.join(", ")} — ${s.runs.map((r) => `"${r.text}" ${JSON.stringify(r.selection)}${Object.keys(r.filters).length ? " " + JSON.stringify(r.filters) : ""} → ${r.winner} ${r.fit ?? ""}% (${r.ranked})`).join(" | ")}`);
  if (jsonAt >= 0) {
    writeFileSync(args[jsonAt + 1], JSON.stringify({ generated: new Date().toISOString().slice(0, 10), phones: phones.length, summary, runs, variants }, null, 1));
    console.log(`\nwrote ${args[jsonAt + 1]}`);
  }
}
