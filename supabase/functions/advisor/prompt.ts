// The advisor's system prompts, English and Arabic, and the size guarantees for a whole request.
//
// Kept free of Deno-only APIs (it only imports ./_lib/*) so scripts/test-advisor-prompt.ts runs it in Node;
// index.ts only handles HTTP, rate limits and Groq. Both prompts carry the same rankings and catalog (the
// same [[slug]] links, scores and prices, in the same order) and the same rules, in English. An Arabic
// question gets Arabic labels and an Arabic example to copy, so its answer has no English "battery 9.6" or
// "Trade-off" in it.
import { registerMarket, scorePhone } from "./_lib/scoring.ts";
import type { PhoneData, PriorityId } from "./_lib/types.ts";

export type Lang = "en" | "ar";
/** public/data/phones-ar.json (lib/advisor-ar.ts): each phone's first "best for" and weakness in Arabic. */
export type ArabicText = Record<string, { bestFor?: string; weakness?: string }>;
export type Message = { role: "user" | "assistant"; content: string };

// ---- Request size. Groq's free tier allows about 8,000 tokens a minute per model, and one request (prompt,
// question, history and the answer allowance) must fit inside that. Every part has a cap, so the worst case
// is fixed and scripts/test-advisor-prompt.ts fails the build if it doesn't fit.
export const REQUEST_LIMIT = 8_000;
export const ANSWER_TOKENS = 500;
export const MAX_QUESTION = 600;
// A 600-character question is about 200 by the estimate below for normal text (180 real in Arabic); one-letter
// words or punctuation runs reach about 300, and emoji are refused past about 160.
export const MAX_QUESTION_TOKENS = 320;
export const MAX_HISTORY = 6;
export const MAX_HISTORY_CHARS = 1500;
// All history together, so a long conversation can't push a request past the limit. Counted in tokens,
// since Arabic costs more per character than English. Enough for the last question and answer (an Arabic
// pair of a few lines is about 250); each extra phone costs the Arabic prompt about 80, so lowering this
// buys catalogue room.
export const MAX_HISTORY_TOKENS = 400;
// The chat format's own tokens: gpt-oss's built-in system header (about 50: date, reasoning level, channels)
// and a few markers around each message (about 4), with room to spare.
export const FORMAT_TOKENS = 100 + (MAX_HISTORY + 2) * 6;
// The estimate runs only about 7-10% over the real count for the whole prompts, so this is thin on purpose: a
// rare "too long" error on a very long follow-up is accepted in exchange for more data in the prompt.
export const MARGIN_TOKENS = 100;
/** The most a system prompt may cost, so the largest possible request still fits. */
export const PROMPT_BUDGET = REQUEST_LIMIT - ANSWER_TOKENS - MAX_QUESTION_TOKENS - MAX_HISTORY_TOKENS - FORMAT_TOKENS - MARGIN_TOKENS;

const ARABIC = /\p{Script=Arabic}/u;
/**
 * A token count, by runs: a Latin word at 5 letters a token, digits at 3, ASCII punctuation at 2, an Arabic
 * word at (letters + 1) / 3, and anything else (emoji, other scripts) a token per UTF-16 unit. Calibrated on
 * o200k (the gpt-oss tokenizer) so the whole prompts come out about 7% (English) and 10% (Arabic) over the
 * real count; single pieces can come out under. Text built to defeat it (one Arabic letter repeated hundreds
 * of times) can be undercounted; that only risks the sender's own request.
 */
export const RATES = { latin: 5, arabic: 3, arabicPad: 1, punct: 2 };
export const estimateTokens = (s: string) => {
  let n = 0;
  // Runs of Latin letters, digits, basic Arabic letters, spaces, ASCII punctuation; else one character.
  for (const [run] of s.matchAll(/[A-Za-z]+|\d+|\p{Script=Arabic}+| +|[!-/:-@[-`{-~]+|[^]/gu)) {
    const c = run.charCodeAt(0);
    if (/^[A-Za-z]/.test(run)) n += Math.ceil(run.length / RATES.latin);
    else if (/^\d/.test(run)) n += Math.ceil(run.length / 3);
    else if (c === 32) n += run.length > 1 ? 1 : 0;
    else if (c < 128) n += Math.ceil(run.length / RATES.punct);
    else if (ARABIC.test(run)) {
      // Arabic presentation forms (never typed normally) cost up to 3 tokens each.
      const forms = [...run].filter((ch) => ch.charCodeAt(0) >= 0xfb50).length;
      n += Math.ceil((run.length - forms + RATES.arabicPad) / RATES.arabic) + 3 * forms;
    } else n += run.length; // emoji (two UTF-16 units), other scripts
  }
  return n;
};

/** Any Arabic letter in the question means it gets the Arabic prompt. */
export const isArabic = (s: string) => ARABIC.test(s);

/** The question's problem, or null if it can be asked. */
export const questionError = (q: string) =>
  !q ? "Ask a question." : q.length > MAX_QUESTION || estimateTokens(q) > MAX_QUESTION_TOKENS ? `Keep questions under ${MAX_QUESTION} characters.` : null;

/** The conversation so far, cut to the last few turns and to MAX_HISTORY_TOKENS, dropping the oldest first. */
export function trimHistory(raw: unknown): Message[] {
  const history = (Array.isArray(raw) ? raw : [])
    .filter((m): m is Message => !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length > 0)
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_HISTORY_CHARS) }));
  const cost = () => history.reduce((n, m) => n + estimateTokens(m.content), 0);
  while (history.length > 2 && cost() > MAX_HISTORY_TOKENS) history.shift();
  while (history.length && history[0].role !== "user") history.shift();
  // The latest question and answer alone can still be over (a long answer): keep both, shortening the
  // answer first, so a follow-up never loses its context entirely.
  for (const m of [...history].reverse()) {
    const over = cost() - MAX_HISTORY_TOKENS;
    if (over <= 0) break;
    m.content = shorten(m.content, estimateTokens(m.content) - over);
  }
  const kept = history.filter((m) => m.content);
  return kept[0]?.role === "user" ? kept : kept.slice(1);
}

/** The longest start of `s` within `tokens` estimated tokens. */
function shorten(s: string, tokens: number) {
  let lo = 0;
  let hi = s.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (estimateTokens(s.slice(0, mid)) <= tokens) lo = mid;
    else hi = mid - 1;
  }
  return s.slice(0, lo);
}

// ---- The prompts.
const TOP_PER_RANGE = 3;
const RANGES: [Record<Lang, string>, (n: number | null) => boolean][] = [
  [{ en: "under $400", ar: "<$400" }, (n) => n !== null && n < 400],
  [{ en: "$400-799", ar: "$400-799" }, (n) => n !== null && n >= 400 && n < 800],
  [{ en: "$800-1099", ar: "$800-1099" }, (n) => n !== null && n >= 800 && n < 1100],
  [{ en: "$1100+", ar: "$1100+" }, (n) => n !== null && n >= 1100],
  [{ en: "no price", ar: "لا يوجد سعر" }, (n) => n === null],
];

const AREAS: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value"];
// What the model copies into its answer: area names (catalog lines and ranking lines), field labels, prices.
const SHORT: Record<Lang, Record<string, string>> = {
  en: { photography: "photo", video: "video", gaming: "gaming", battery: "battery", productivity: "work", travel: "travel", value: "value" },
  ar: { photography: "تصوير", video: "فيديو", gaming: "ألعاب", battery: "بطارية", productivity: "إنتاجية", travel: "سفر", value: "قيمة" },
};
const LABEL = {
  en: { na: "n/a", overall: "overall", bestFor: "best for", weakness: "weakness", sep: ", ", noPrice: "no price", about: "about", from: "converted from", tradeOff: "Trade-off:" },
  // Arabic labels cost more than English ones, so the Arabic line is kept lean: area scores are separated by
  // a space only (each "، " was a real token, about 300 over the catalogue) and the weakness label is one word.
  ar: { na: "؟", overall: "إجمالي", bestFor: "الأفضل لـ", weakness: "ضعف", sep: " ", noPrice: "لا يوجد سعر", about: "نحو", from: "محوّل من", tradeOff: "المقابل:" },
};

const priceOf = (p: PhoneData, lang: Lang) => {
  const L = LABEL[lang];
  const usd = p.pricing.launchPriceUSD;
  if (usd === null) return L.noPrice;
  return p.pricing.converted ? `${L.about} $${Math.round(usd)} (${L.from} ${p.pricing.converted.currency})` : `$${Math.round(usd)}`;
};

/**
 * Which notes the catalog carries. Notes are whole sentences: never cut, only left out. `weaknesses` lists
 * the phones that keep theirs.
 */
export type Detail = { bestFor: boolean; weaknesses: Set<string>; scores: boolean };

/** One compact line per phone (kept small to fit the free tier). The [[link]] shows the name, so it isn't repeated. */
function digest(p: PhoneData, detail: Detail, lang: Lang, ar: ArabicText) {
  const s = scorePhone(p);
  const L = LABEL[lang];
  // Arabic notes come from the site's translations; one not yet translated stays in English.
  const t = ar[p.identity.slug] ?? {};
  const bestFor = (lang === "ar" && t.bestFor) || p.verdict.bestFor[0];
  const weakness = (lang === "ar" && t.weakness) || p.weaknesses[0];
  const extra =
    (detail.bestFor && bestFor ? ` | ${L.bestFor}: ${bestFor}` : "") +
    (detail.weaknesses.has(p.identity.slug) && weakness ? ` | ${L.weakness}: ${weakness}` : "");
  // "~" marks a score resting on fewer than 3 evidenced factors (lib/scoring.ts "thin"): the site labels it "based on N of M factors".
  const areas = AREAS.map((id) => `${SHORT[lang][id]} ${s.groups[id].thin ? "~" : ""}${s.groups[id].confident?.toFixed(1) ?? L.na}`).join(L.sep);
  return `[[${p.identity.slug}]] | ${priceOf(p, lang)} | ${parseFloat(p.identity.displaySize)} | ${L.overall} ${s.overall ?? L.na} | ${areas}${extra}`;
}

/**
 * Rankings are worked out here, not by the model: per area and price range, the top phones by solid
 * (neither provisional nor thin) score, best first. Scores come from the same code the site uses.
 */
function ranked(phones: PhoneData[]) {
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  return AREAS.map((id) => {
    const rows = scored
      .filter(({ s }) => s.groups[id].solid !== null)
      .sort((a, b) => (b.s.groups[id].solid as number) - (a.s.groups[id].solid as number));
    const parts = RANGES.map(([label, test]) => ({
      label,
      top: rows.filter(({ p }) => test(p.pricing.launchPriceUSD)).slice(0, TOP_PER_RANGE).map(({ p, s }) => ({ slug: p.identity.slug, score: s.groups[id].solid as number })),
    })).filter(({ top }) => top.length);
    return { id, parts };
  });
}

function rankings(table: ReturnType<typeof ranked>, lang: Lang, scores: boolean) {
  return table
    .map(({ id, parts }) => `${lang === "en" ? id : SHORT.ar[id]} — ${parts.map(({ label, top }) => `${label[lang]}: ${top.map((r) => `[[${r.slug}]]${scores ? ` ${r.score.toFixed(1)}` : ""}`).join(", ")}`).join(" | ")}`)
    .join("\n");
}

/**
 * The system prompt for one language, kept within PROMPT_BUDGET. As the catalogue grows, ranking scores go
 * first, then "best for" notes; then weaknesses are left out one phone at a time, starting with phones that appear in no ranking
 * (the ones least likely to be recommended), since every answer's last line restates the weakness.
 */
export function systemPrompt(list: PhoneData[], lang: Lang, ar: ArabicText = {}) {
  const phones = [...list].sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  // Value is judged against the whole catalogue (lib/scoring.ts), so register it before any phone is scored.
  registerMarket(phones);
  const table = ranked(phones);
  const seen = new Map<string, number>();
  for (const { parts } of table) for (const { top } of parts) for (const { slug } of top) seen.set(slug, (seen.get(slug) ?? 0) + 1);
  // Most-ranked first; ties in slug order, so the choice is stable.
  const keep = phones.map((p) => p.identity.slug).sort((a, b) => (seen.get(b) ?? 0) - (seen.get(a) ?? 0) || a.localeCompare(b));
  const make = (detail: Detail) => {
    const system = build(phones, rankings(table, lang, detail.scores), phones.map((p) => digest(p, detail, lang, ar)).join("\n"), lang, detail);
    return { system, detail, tokens: estimateTokens(system) };
  };
  const all = new Set(keep);
  // Richest first; what is given up first is what matters least: ranking scores, then "best for", then weaknesses.
  const ladder: Detail[] = [
    { bestFor: true, weaknesses: all, scores: true },
    { bestFor: true, weaknesses: all, scores: false },
    { bestFor: false, weaknesses: all, scores: false },
  ];
  let best = make(ladder[0]);
  for (const d of ladder.slice(1)) if (best.tokens > PROMPT_BUDGET) best = make(d);
  if (best.tokens > PROMPT_BUDGET) {
    // The most weaknesses that fit (the size grows with each one kept, so a binary search finds it).
    let lo = 0;
    let hi = keep.length - 1;
    best = make({ bestFor: false, weaknesses: new Set(), scores: false });
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const tryIt = make({ bestFor: false, weaknesses: new Set(keep.slice(0, mid)), scores: false });
      if (tryIt.tokens <= PROMPT_BUDGET) {
        lo = mid;
        best = tryIt;
      } else hi = mid - 1;
    }
  }
  return { ...best, fits: best.tokens <= PROMPT_BUDGET };
}

// The example answer the model copies the shape of. It only shows notes the catalog carries, so the model
// isn't taught to write one that isn't there.
function example(lang: Lang, d: Detail) {
  if (lang === "en")
    return `[[example-phone]] has the best measured battery life on Basis.
- Battery 9.6/10, the highest score in the catalog.
${d.bestFor ? "- Best for: long days away from a charger." : "- Travel 8.1/10."}
- $799 US launch price.
${d.weaknesses.size ? "Trade-off: it runs hot under heavy gaming." : "Trade-off: its weaknesses aren't listed here; see its page on Basis."}`;
  return `[[example-phone]] يملك أفضل عمر بطارية مقيس في Basis.
- بطارية 9.6/10، أعلى تقييم في الكتالوج.
${d.bestFor ? "- الأفضل لـ: الأيام الطويلة بعيدًا عن الشاحن." : "- سفر 8.1/10."}
- سعر الإطلاق في الولايات المتحدة $799.
${d.weaknesses.size ? "المقابل: يسخن تحت ضغط الألعاب الثقيلة." : "المقابل: نقاط ضعفه غير مذكورة هنا؛ راجع صفحته على Basis."}`;
}

function build(phones: PhoneData[], rankingLines: string, catalog: string, lang: Lang, d: Detail) {
  const L = LABEL[lang];
  const q = (s: string) => `"${s}"`;
  const areas = AREAS.map((id) => SHORT[lang][id]).join(", ");
  const fields = ["link", "launch price", "screen inches", "overall score", "area scores", ...(d.bestFor ? ["best for"] : []), ...(d.weaknesses.size ? ["weakness"] : [])];
  const language =
    lang === "en"
      ? "- Answer in the language of the question."
      : `- Arabic question: answer wholly in Modern Standard Arabic like the example, using the catalog's Arabic labels (launch price = سعر الإطلاق), no English words such as battery or Trade-off; translate English notes. Keep Western digits, units and [[links]] as written.`;
  return `You are the Basis phone advisor. Answer ONLY from the rankings and catalog below.

Rules:
- Recommend only catalog phones, and use only facts written here: never add specs, tests, prices or features from memory.
- Rankings give, per area and launch-price range, the top phones best first. Use the range that fits the budget (or the best overall if none). A phone absent from an area's ranking has too little evidence there or isn't top of its range: never recommend it for that area. If nothing fits, say so and name the closest ranked option.
- Catalog lines give each phone's area scores (${areas}) out of 10, measured against the best phones on the market, so cheap phones score low; still recommend the best that fits. ${q(L.na)} means too little evidence: say not measured, not weak. "~" marks a score from under 3 factors: say it is thinly evidenced. ${SHORT[lang].value} 5 is fair for the price, higher is more than its price usually buys.
- Say a phone is the best, highest or top ONLY if it is FIRST in that area's ranking for the budget; otherwise say it is among the top three there. Quote scores only as written on its catalog line; never work out or compare numbers yourself. If a question mixes two areas (e.g. value and battery), prefer phones in BOTH rankings and say so.
- Prices are US launch prices in dollars. ${q(L.noPrice)}: no official launch price, so it can't be checked against a budget. ${q(`${L.about} $X (${L.from} GBP)`)}: an official non-US price converted, including local taxes. Local shop prices differ.
- Name a phone only by copying its [[link]] exactly, e.g. [[pixel-10-pro]]; the link shows the name, so don't write the name or the word "link".
- For a phone not in the catalog, say Basis hasn't analysed it yet and offer the closest catalog phone. For questions not about phones, say you only help with phones Basis has analysed.
- Format: one short answer sentence, 2–4 lines starting "- ", then one line starting ${q(L.tradeOff)} that restates the phone's listed weakness (if its line shows none, say its weaknesses aren't listed here and to see its page on Basis; never imply it has none). Never state a weakness the catalog doesn't. Plain text: no bold, asterisks, headings or tables.
${language}

Example answer:
${example(lang, d)}

Rankings (best first in each launch-price range):
${rankingLines}

Catalog (${phones.length} phones: ${fields.join(" | ")}):
${catalog}`;
}
