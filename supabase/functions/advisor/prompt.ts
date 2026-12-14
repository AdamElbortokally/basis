// The advisor's system prompts, English and Arabic, and the size guarantees for a whole request.
//
// Kept free of Deno-only APIs (it only imports ./_lib/*) so scripts/test-advisor-prompt.ts runs it in Node;
// index.ts only handles HTTP, rate limits and Groq. Both prompts carry the same rankings and the same rules,
// in English, and the same catalog policy: an index line names every phone on Basis, and catalog lines give
// details only for the phones the question needs (the ones it names, the ones the rankings feature, and as
// many of the rest as fit). That keeps the prompt inside Groq's free tier as the catalogue grows, where
// sending every phone's full line would not. An Arabic question gets Arabic labels and an Arabic example to
// copy, so its answer has no English "battery 9.6" or "Trade-off" in it.
import { registerMarket, scorePhone, type PhoneScore } from "./_lib/scoring.ts";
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
// pair of a few lines is about 250).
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

// ---- Finding the phones a question names.
// Phones are named three ways: an explicit [[slug]] (what past answers use, so follow-ups resolve), the model
// name in any case ("Pixel 10 Pro", "galaxy z flip 8", "Redmi Note 15 Pro+"), and common Arabic spellings
// ("آيفون ١٨ برو ماكس", "جالكسي اس ٢٦"). Matching is deliberately generous — a few extra phones cost a few
// lines, a missed one costs the answer — and capped at MAX_MENTIONED.
export const MAX_MENTIONED = 6;

const SLUG_LINK = /\[\[([a-z0-9][a-z0-9-]*)\]\]/g;
// Arabic-Indic (٠-٩) and Extended Arabic-Indic (۰-۹) digits become Western ones before matching.
const AR_DIGITS = /[٠-٩۰-۹]/g;
// Arabic words for brands, model tiers and "note"/"s" that users type instead of the Latin name. Longer
// phrases come first so "ون بلس" is read as oneplus before "بلس" is read as plus.
const AR_TERMS: [string, string][] = [
  ["ون بلس", "oneplus"],
  ["ونبلس", "oneplus"],
  ["أيفون", "iphone"],
  ["ايفون", "iphone"],
  ["آيفون", "iphone"],
  ["جالكسي", "galaxy"],
  ["جالاكسي", "galaxy"],
  ["جلاكسي", "galaxy"],
  ["سامسونج", "samsung"],
  ["سامسونغ", "samsung"],
  ["بكسل", "pixel"],
  ["بيكسل", "pixel"],
  ["شاومي", "xiaomi"],
  ["شاومى", "xiaomi"],
  ["ريدمي", "redmi"],
  ["انفنكس", "infinix"],
  ["تكنو", "tecno"],
  ["اوبو", "oppo"],
  ["أوبو", "oppo"],
  ["فيفو", "vivo"],
  ["هونر", "honor"],
  ["ريلمي", "realme"],
  ["موتورولا", "motorola"],
  ["نوكيا", "nokia"],
  ["سوني", "sony"],
  ["نوت", "note"],
  ["اس", "s"],
  ["برو", "pro"],
  ["الترا", "ultra"],
  ["ماكس", "max"],
  ["بلس", "plus"],
  ["ميني", "mini"],
];
// Names of four letters or more may carry an attached "ال", "و", "ب", "ل" or "لل" ("الايفون", "بالايفون",
// "للجالكسي"); shorter words ("اس", "برو", "نوت") must stand alone, so they never match inside other words.
const AR_PREFIX = "(?:وال|بال|لل|ال|و|ب|ل)?";
const AR_RES = AR_TERMS.map(
  ([term, latin]) =>
    [new RegExp(`(?<![\\p{Script=Arabic}])${term.length >= 4 ? AR_PREFIX : ""}${term}(?![\\p{Script=Arabic}])`, "gu"), ` ${latin} `] as const,
);

/**
 * The text as one run of lowercase letters and digits, with Arabic spellings and digits translated and "+" read
 * as "plus", plus where its words start and end, so a name only matches whole words ("10a" never matches
 * inside "under 10 and").
 */
function matchStream(text: string) {
  let s = text.replace(AR_DIGITS, (c) => String(c.charCodeAt(0) & 15)).replace(/\+/g, " plus ");
  for (const [re, latin] of AR_RES) s = s.replace(re, latin);
  const words = s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const starts = new Set<number>();
  const ends = new Set<number>();
  let at = 0;
  for (const w of words) {
    starts.add(at);
    at += w.length;
    ends.add(at);
  }
  return { stream: words.join(""), starts, ends };
}

/** Where `key` first appears in the stream as whole words, or -1. */
function findWhole({ stream, starts, ends }: ReturnType<typeof matchStream>, key: string) {
  for (let pos = stream.indexOf(key); pos !== -1; pos = stream.indexOf(key, pos + 1))
    if (starts.has(pos) && ends.has(pos + key.length)) return pos;
  return -1;
}

/**
 * The phones the question or its history names, in order of mention (the question first, then the most
 * recent history back), capped at MAX_MENTIONED. [[slug]] links count directly; names are matched against
 * each slug's letters-and-digits form (and the form without the brand), so "Pixel 10 Pro XL" also catches
 * "pixel-10-pro" — the longer match wins and the shorter inside it is dropped.
 */
function mentionedPhones(pre: Prepared, question: string, history: Message[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const texts = [question, ...[...history].reverse().map((m) => m.content)];
  for (const text of texts) {
    if (!text) continue;
    const ordered: string[] = [];
    for (const m of text.matchAll(SLUG_LINK)) if (pre.segs.has(m[1]) && !ordered.includes(m[1])) ordered.push(m[1]);
    // Name matches in the reduced stream (links taken out), each slug at its longest key found.
    const ms = matchStream(text.replace(SLUG_LINK, " "));
    const spans: { slug: string; pos: number; len: number }[] = [];
    for (const [slug, keys] of pre.keys) {
      let best: { slug: string; pos: number; len: number } | null = null;
      for (const key of keys) {
        const pos = findWhole(ms, key);
        if (pos !== -1 && (!best || key.length > best.len)) best = { slug, pos, len: key.length };
      }
      if (best) spans.push(best);
    }
    // Drop a match sitting entirely inside a longer one ("pixel 10 pro" inside "pixel 10 pro xl").
    const named = spans
      .filter((a) => !spans.some((b) => b.slug !== a.slug && b.pos <= a.pos && b.pos + b.len >= a.pos + a.len && b.len > a.len))
      .sort((a, b) => a.pos - b.pos || b.len - a.len);
    for (const { slug } of named) if (!ordered.includes(slug)) ordered.push(slug);
    for (const slug of ordered) {
      if (seen.has(slug)) continue;
      seen.add(slug);
      out.push(slug);
      if (out.length >= MAX_MENTIONED) return out;
    }
  }
  return out;
}

/**
 * Everything the prompt needs that doesn't depend on the question, built once per fetched catalogue (index.ts
 * caches it per language for 10 minutes). The catalog lines themselves are assembled per request in
 * systemPrompt(), which is what keeps the prompt inside the token budget as phones are added.
 */
export type Prepared = {
  lang: Lang;
  total: number;
  /** One line naming every phone on Basis as [[slug]], so any phone can be linked even without a catalog line. */
  index: string;
  rankings: { scores: string; plain: string };
  /** Per phone: the fixed head of its catalog line and its two optional notes, each with the leading " | ". */
  segs: Map<string, { head: string; best: string; weak: string }>;
  /** Every phone by slug, most-ranked first (ties by slug); phones in no ranking last, in slug order. */
  priority: string[];
  rankCount: Map<string, number>;
  /** Phones that are #1 in at least one ranking range: the model may call them "best", so they must have a line. */
  firsts: ReadonlySet<string>;
  /** Each slug's letters-and-digits forms (with and without the brand), for finding phone names in questions. */
  keys: ReadonlyMap<string, string[]>;
};

/**
 * Rankings are worked out here, not by the model: per area and price range, the top phones by solid
 * (neither provisional nor thin) score, best first. Scores come from the same code the site uses.
 */
function ranked(scored: { p: PhoneData; s: PhoneScore }[]) {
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

/** One phone's catalog line in three pieces: the always-present head and the two optional notes. */
function segments(p: PhoneData, s: PhoneScore, lang: Lang, ar: ArabicText) {
  const L = LABEL[lang];
  // Arabic notes come from the site's translations; one not yet translated stays in English.
  const t = ar[p.identity.slug] ?? {};
  const bestFor = (lang === "ar" && t.bestFor) || p.verdict.bestFor[0];
  const weakness = (lang === "ar" && t.weakness) || p.weaknesses[0];
  // "~" marks a score resting on fewer than 3 evidenced factors (lib/scoring.ts "thin"): the site labels it "based on N of M factors".
  const areas = AREAS.map((id) => `${SHORT[lang][id]} ${s.groups[id].thin ? "~" : ""}${s.groups[id].confident?.toFixed(1) ?? L.na}`).join(L.sep);
  return {
    head: `[[${p.identity.slug}]] | ${priceOf(p, lang)} | ${parseFloat(p.identity.displaySize)} | ${L.overall} ${s.overall ?? L.na} | ${areas}`,
    best: bestFor ? ` | ${L.bestFor}: ${bestFor}` : "",
    weak: weakness ? ` | ${L.weakness}: ${weakness}` : "",
  };
}

/**
 * A slug's match keys: all of it ("galaxys26ultra"), and without the brand ("s26ultra", "reno16", "zflip8")
 * when that still has a letter and a digit, so "S26 Ultra" or "Reno 16" match but a bare "17" or "pro" never does.
 */
function nameKeys(slug: string) {
  const full = slug.replace(/[^a-z0-9]/g, "");
  const rest = slug.split("-").slice(1).join("");
  return /[a-z]/.test(rest) && /\d/.test(rest) && rest.length >= 3 ? [full, rest] : [full];
}

export function prepare(list: PhoneData[], lang: Lang, ar: ArabicText = {}): Prepared {
  const phones = [...list].sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  // Value is judged against the whole catalogue (lib/scoring.ts), so register it before any phone is scored.
  registerMarket(phones);
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  const table = ranked(scored);
  const rankCount = new Map<string, number>();
  const firsts = new Set<string>();
  for (const { parts } of table)
    for (const { top } of parts)
      top.forEach(({ slug }, i) => {
        rankCount.set(slug, (rankCount.get(slug) ?? 0) + 1);
        if (i === 0) firsts.add(slug);
      });
  const priority = phones
    .map((p) => p.identity.slug)
    .sort((a, b) => (rankCount.get(b) ?? 0) - (rankCount.get(a) ?? 0) || a.localeCompare(b));
  const indexSlugs = phones.map((p) => `[[${p.identity.slug}]]`).join(" ");
  return {
    lang,
    total: phones.length,
    index: `${lang === "ar" ? "الفهرس" : "Index"} (${lang === "ar" ? "كل هواتف Basis" : "every phone on Basis"}): ${indexSlugs}`,
    rankings: { scores: rankings(table, lang, true), plain: rankings(table, lang, false) },
    segs: new Map(scored.map(({ p, s }) => [p.identity.slug, segments(p, s, lang, ar)])),
    priority,
    rankCount,
    firsts,
    keys: new Map(phones.map((p) => [p.identity.slug, nameKeys(p.identity.slug)])),
  };
}

export type PromptResult = {
  system: string;
  tokens: number;
  fits: boolean;
  detail: Detail;
  /** The phones that got a catalog line, in catalog order. */
  chosen: string[];
  /** The phones the question or history named (capped at MAX_MENTIONED). */
  mentioned: string[];
};

/**
 * The system prompt for one question. Catalog lines go in priority order: phones the question or history
 * names, then every phone in the rankings (most-ranked first), then the rest while they fit. The fit ladder
 * is the old one — ranking scores go first, then "best for", then weaknesses (mentioned phones keep theirs
 * longest) — but it now only has to fit the phones that must have lines; the rest fill what room is left.
 */
export function systemPrompt(pre: Prepared, question = "", history: Message[] = []): PromptResult {
  const mentioned = mentionedPhones(pre, question, history);
  const mset = new Set(mentioned);
  // Catalog order: mentioned phones first (in mention order), then pre.priority (ranked, then the rest).
  const order = [...mentioned, ...pre.priority.filter((s) => !mset.has(s))];
  const rankedSet = new Set(pre.priority.filter((s) => (pre.rankCount.get(s) ?? 0) > 0));
  // Phones that must have a line: the mentioned ones and every ranked phone. Phones #1 in a ranking are
  // protected even from the last-resort trim, since the model may call them "best".
  const must = new Set([...mentioned, ...rankedSet]);
  const mustOrdered = order.filter((s) => must.has(s));
  const weakAll = new Set(pre.segs.keys());

  const seg = (slug: string, bestFor: boolean, weakOn: boolean) => {
    const g = pre.segs.get(slug)!;
    return g.head + (bestFor ? g.best : "") + (weakOn ? g.weak : "");
  };
  const lineOf = (slug: string, d: Detail) => seg(slug, d.bestFor, d.weaknesses.has(slug));
  const render = (d: Detail, catalog: string) => build(pre, d, catalog, d.scores ? pre.rankings.scores : pre.rankings.plain);
  const headTok = (d: Detail) => estimateTokens(render(d, ""));

  // Chosen lines for a detail level: every must phone, then the rest in priority order while they fit.
  // Tokens are additive here — the catalog is the last section and lines join with "\n", which the estimate
  // always counts as its own run — so the running total is exact.
  const assemble = (d: Detail, ord: string[], mst: Set<string>) => {
    const catalog: string[] = [];
    const inCat = new Set<string>();
    let tok = headTok(d);
    const add = (slug: string, force: boolean) => {
      if (inCat.has(slug)) return true;
      const line = lineOf(slug, d);
      const cost = estimateTokens(line) + (catalog.length ? 1 : 0);
      if (!force && tok + cost > PROMPT_BUDGET) return false;
      catalog.push(line);
      inCat.add(slug);
      tok += cost;
      return true;
    };
    for (const s of ord) if (mst.has(s)) add(s, true);
    for (const s of ord) if (!mst.has(s) && !add(s, false)) break;
    const system = render(d, catalog.join("\n"));
    const tokens = estimateTokens(system);
    return { system, tokens, fits: tokens <= PROMPT_BUDGET, detail: d, chosen: ord.filter((s) => inCat.has(s)) };
  };

  // What the must phones alone cost at a detail level (the catalog is just their lines).
  const mustTok = (d: Detail) => {
    let n = headTok(d) + Math.max(0, mustOrdered.length - 1);
    for (const s of mustOrdered) n += estimateTokens(lineOf(s, d));
    return n;
  };

  // Richest first; detail is only given up when the phones that must have lines don't fit.
  const ladder: Detail[] = [
    { bestFor: true, weaknesses: weakAll, scores: true },
    { bestFor: true, weaknesses: weakAll, scores: false },
    { bestFor: false, weaknesses: weakAll, scores: false },
  ];
  for (const d of ladder) {
    if (mustTok(d) <= PROMPT_BUDGET) {
      const r = assemble(d, order, must);
      return { ...r, mentioned };
    }
  }

  // Last resort: no ranking scores, no "best for", and weaknesses kept for the longest prefix of the
  // priority order that still fits the must phones — mentioned phones are first in that order, so they
  // keep theirs longest. If even bare lines don't fit, the lowest-ranked non-essential phones lose theirs.
  const M = mustOrdered.length;
  const base = mustOrdered.map((slug) => {
    const g = pre.segs.get(slug)!;
    return { slug, head: estimateTokens(g.head), extra: estimateTokens(g.head + g.weak) - estimateTokens(g.head) };
  });
  const headNoWeak = headTok({ bestFor: false, weaknesses: new Set(), scores: false });
  const headWeak = headTok({ bestFor: false, weaknesses: weakAll, scores: false });
  const baseSum = base.reduce((n, b) => n + b.head, 0);
  const seps = Math.max(0, M - 1);
  // cost(k): must phones in order positions < k also carry their weakness note.
  let cum = 0;
  let bestK = -1;
  for (let k = 0; k <= M; k++) {
    const cost = (k > 0 ? headWeak : headNoWeak) + seps + baseSum + cum;
    if (cost > PROMPT_BUDGET) break;
    bestK = k;
    cum += base[k]?.extra ?? 0;
  }
  let ord2 = order;
  let mst2 = must;
  let mo2 = mustOrdered;
  let sum2 = baseSum;
  if (bestK < 0) {
    // Even with no weaknesses the must phones are too many: drop the lowest-ranked ones that aren't
    // mentioned or first in a ranking, until the rest fit.
    const safe = new Set([...mentioned, ...pre.firsts]);
    const rankOf = (s: string) => pre.rankCount.get(s) ?? 0;
    const trimmable = mo2.filter((s) => !safe.has(s)).sort((a, b) => rankOf(a) - rankOf(b) || b.localeCompare(a));
    const baseOf = new Map(base.map((b) => [b.slug, b.head]));
    for (const slug of trimmable) {
      if (headNoWeak + Math.max(0, mo2.length - 1) + sum2 <= PROMPT_BUDGET) break;
      mo2 = mo2.filter((s) => s !== slug);
      sum2 -= baseOf.get(slug) ?? 0;
      ord2 = ord2.filter((s) => s !== slug);
      mst2 = new Set([...mst2].filter((s) => s !== slug));
    }
    bestK = 0;
  }
  const weakSet = new Set(ord2.slice(0, bestK));
  const d: Detail = { bestFor: false, weaknesses: weakSet, scores: false };
  const r = assemble(d, ord2, mst2);
  return { ...r, mentioned };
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

function build(pre: Prepared, d: Detail, catalog: string, rankingLines: string) {
  const lang = pre.lang;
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
- Recommend only phones that have a catalog line, and use only facts written here: never add specs, tests, prices or features from memory.
- Rankings give, per area and launch-price range, the top phones best first. Use the range that fits the budget (or the best overall if none). A phone absent from an area's ranking has too little evidence there or isn't top of its range: never recommend it for that area. If nothing fits, say so and name the closest ranked option.
- Catalog lines give each phone's area scores (${areas}) out of 10, measured against the best phones on the market, so cheap phones score low; still recommend the best that fits. ${q(L.na)} means too little evidence: say not measured, not weak. "~" marks a score from under 3 factors: say it is thinly evidenced. ${SHORT[lang].value} 5 is fair for the price, higher is more than its price usually buys.
- Say a phone is the best, highest or top ONLY if it is FIRST in that area's ranking for the budget; otherwise say it is among the top three there. Quote scores only as written on its catalog line; never work out or compare numbers yourself. If a question mixes two areas (e.g. value and battery), prefer phones in BOTH rankings and say so.
- Prices are US launch prices in dollars. ${q(L.noPrice)}: no official launch price, so it can't be checked against a budget. ${q(`${L.about} $X (${L.from} GBP)`)}: an official non-US price converted, including local taxes. Local shop prices differ.
- Name a phone only by copying its [[link]] exactly, e.g. [[pixel-10-pro]]; the link shows the name, so don't write the name or the word "link".
- The index lists every phone on Basis; catalog lines carry details only for the phones this answer needs. For a phone in the index without a catalog line, link it with its [[slug]] and say Basis has analysed it but its details are not in this answer. For a phone missing from the index, say Basis hasn't analysed it yet and offer the closest catalog phone. For questions not about phones, say you only help with phones Basis has analysed.
- Format: one short answer sentence, 2–4 lines starting "- ", then one line starting ${q(L.tradeOff)} that restates the phone's listed weakness (if its line shows none, say its weaknesses aren't listed here and to see its page on Basis; never imply it has none). Never state a weakness the catalog doesn't. Plain text: no bold, asterisks, headings or tables.
${language}

Example answer:
${example(lang, d)}

${pre.index}

Rankings (best first in each launch-price range):
${rankingLines}

Catalog (${pre.total} phones on Basis; lines for the ones this question needs: ${fields.join(" | ")}):
${catalog}`;
}
