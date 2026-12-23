// Tests for the Ask Basis prompts and request size (supabase/functions/advisor/prompt.ts), built from the local
// data exactly as the function builds them from the published phones.json and phones-ar.json.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { advisorArabicFile } from "../lib/advisor-ar.ts";
import type { PhoneData } from "../lib/types.ts";
import {
  ANSWER_TOKENS,
  estimateTokens,
  FORMAT_TOKENS,
  isArabic,
  MARGIN_TOKENS,
  MAX_HISTORY,
  MAX_HISTORY_CHARS,
  MAX_HISTORY_TOKENS,
  MAX_MENTIONED,
  MAX_QUESTION,
  MAX_QUESTION_TOKENS,
  prepare,
  PROMPT_BUDGET,
  type PromptResult,
  questionError,
  REQUEST_LIMIT,
  systemPrompt,
  trimHistory,
  type ArabicText,
  type Lang,
  type Message,
} from "../supabase/functions/advisor/prompt.ts";

// 1. Which prompt a question gets.
assert.ok(isArabic("ما أفضل هاتف للبطارية؟"));
assert.ok(isArabic("best phone تحت 500 دولار"), "a mixed question counts as Arabic");
assert.ok(!isArabic("Best camera under $600?"));
assert.ok(!isArabic("Which is better, [[pixel-10-pro]] or [[galaxy-s26]]?"));

// 2. The token estimate stays calibrated. Real counts measured with the o200k tokenizer the gpt-oss models
// use; if an edit to estimateTokens or the prompt format makes it undercount, re-measure before changing these.
const MEASURED: [string, number][] = [
  ["[[galaxy-a27]] | $350 | 6.7 | overall 2.7 | photo 0.4, video 2.7, gaming 2.2, battery 3.3, work 4.7, travel 2.8, value 8.9 | weakness: Slow chip (Geekbench 6 multi-core 2,973; Wild Life Extreme 911).", 85],
  ["[[galaxy-a27]] | $350 | 6.7 | إجمالي 2.7 | تصوير 0.4، فيديو 2.7، ألعاب 2.2، بطارية 3.3، إنتاجية 4.7، سفر 2.8، قيمة 8.9 | نقطة الضعف: معالج بطيء (Geekbench 6 متعدد الأنوية 2,973؛ Wild Life Extreme ‏911).", 95],
  ["[[iphone-18-pro-max]] | $1299 | 6.9 | overall 8.4 | photo 7.7, video 10.0, gaming 7.1, battery 8.7, work 8.6, travel 8.7, value 2.2 | weakness: Heavy at 249 g.", 73],
  ["[[iphone-18-pro-max]] | $1299 | 6.9 | إجمالي 8.4 | تصوير 7.7، فيديو 10.0، ألعاب 7.1، بطارية 8.7، إنتاجية 8.6، سفر 8.7، قيمة 2.2 | نقطة الضعف: ثقيل بوزن 249 غ.", 82],
  ["ثقيل بوزن 249 غ.", 9],
  // The Arabic catalog line since December 2026 (space-separated area scores, one-word weakness label).
  ["[[galaxy-a27]] | $350 | 6.7 | إجمالي 2.7 | تصوير 0.4 فيديو 2.7 ألعاب 2.2 بطارية 3.3 إنتاجية 4.7 سفر 2.8 قيمة 8.9 | ضعف: معالج بطيء (Geekbench 6 متعدد الأنوية 2,973؛ Wild Life Extreme ‏911).", 86],
  ["[[iphone-18-pro-max]] | $1299 | 6.9 | إجمالي 8.4 | تصوير 7.7 فيديو 10.0 ألعاب 7.1 بطارية 8.7 إنتاجية 8.6 سفر 8.7 قيمة 2.2 | ضعف: ثقيل بوزن 249 غ.", 73],
  ["battery — under $400: [[moto-g-2026]], [[redmi-note-15-5g]], [[galaxy-a27]] | $400-799: [[redmi-note-17-pro-max]], [[honor-600]], [[redmi-note-15-pro-plus]] | $800-1099: [[xiaomi-17t-pro]], [[oneplus-15]], [[xiaomi-17t]] | $1100+: [[iphone-18-pro-max]], [[xiaomi-17-ultra]], [[oppo-reno16-pro]] | no price: [[oppo-find-x10-pro-max]], [[vivo-v70-fe]], [[realme-16-pro-plus]]", 144],
  ["بطارية — أقل من $400: [[moto-g-2026]], [[redmi-note-15-5g]], [[galaxy-a27]] | $400-799: [[redmi-note-17-pro-max]], [[honor-600]], [[redmi-note-15-pro-plus]] | $800-1099: [[xiaomi-17t-pro]], [[oneplus-15]], [[xiaomi-17t]] | $1100 فأكثر: [[iphone-18-pro-max]], [[xiaomi-17-ultra]], [[oppo-reno16-pro]] | لا يوجد سعر: [[oppo-find-x10-pro-max]], [[vivo-v70-fe]], [[realme-16-pro-plus]]", 149],
  ["هل [[redmi-note-17-pro-max]] أفضل من [[galaxy-s26]] للتصوير الليلي؟ أريد بطارية تدوم يومين وشاشة 120Hz وسعر أقل من 15000 جنيه.", 46],
  ["ايه احسن موبايل للالعاب ببطارية كبيرة تحت 20 الف جنيه؟ مش عايز ايفون", 26],
  ["Is the [[pixel-10a]] or the [[iphone-17e]] better for a student on a budget of $500 who games a little?", 31],
  ["الأداء المستدام لمعالج الرسوميات محل خلاف: 60% ‏(GSMArena) مقابل 99% ‏(PhoneArena)، ورأى Notebookcheck تعطل اختبارات الإجهاد.", 42],
  ["Sustained GPU performance is disputed: 60% (GSMArena) vs 99% (PhoneArena), and Notebookcheck saw stress tests crash.", 32],
];
// The estimate is calibrated on the total (single lines may be under); it should be a little over, about 8%.
const measuredReal = MEASURED.reduce((n, [, real]) => n + real, 0);
const measuredEst = MEASURED.reduce((n, [s]) => n + estimateTokens(s), 0);
assert.ok(
  measuredEst >= measuredReal && measuredEst <= measuredReal * 1.15,
  `the estimate is ${measuredEst} for ${measuredReal} real tokens (${(measuredEst / measuredReal).toFixed(2)}x); re-measure with o200k and recalibrate RATES in prompt.ts`,
);

// 3. The question and history caps.
const arQuestion = "ما هو أفضل هاتف للتصوير والبطارية ".repeat(40).slice(0, MAX_QUESTION);
assert.equal(questionError(arQuestion), null, "a full-length Arabic question is accepted");
assert.equal(questionError("x".repeat(MAX_QUESTION)), null, "a full-length English question is accepted");
assert.ok(questionError("x".repeat(MAX_QUESTION + 1)));
assert.ok(questionError("😀".repeat(MAX_QUESTION / 2)), "a question that would cost too many tokens is refused");
assert.ok(questionError(""));
for (const text of ["ب".repeat(MAX_HISTORY_CHARS), "و ".repeat(MAX_HISTORY_CHARS / 2), "a".repeat(MAX_HISTORY_CHARS), "😀".repeat(MAX_HISTORY_CHARS)]) {
  const raw = Array.from({ length: MAX_HISTORY + 4 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: text }));
  const h = trimHistory(raw);
  assert.ok(h.reduce((n, m) => n + estimateTokens(m.content), 0) <= MAX_HISTORY_TOKENS, "history is cut to its token cap");
  assert.ok(h.length <= MAX_HISTORY && (h.length === 0 || h[0].role === "user"));
}
// A realistic last exchange (a question and a five-line Arabic answer) is kept whole, and a very long answer is
// shortened rather than losing the conversation.
const Q = "ما أفضل هاتف للبطارية بأقل من 500 دولار؟ أستخدم الهاتف كثيرًا في السفر وأريد شاشة كبيرة.";
const A = `[[redmi-note-17-pro-max]] هو الأفضل للبطارية بأقل من 500 دولار.
- بطارية 10.0/10، أعلى تقييم في فئته السعرية.
- سفر 7.0/10 وقيمة 7.9/10، وهو خيار متوازن للاستخدام اليومي والتنقل.
- سعر الإطلاق نحو $494 (محوّل من MYR)، وتختلف أسعار المتاجر المحلية.
- إن أردت بديلًا، فإن [[honor-600]] يحقق بطارية 7.6/10 بسعر نحو $749.
المقابل: نقاط ضعفه غير مذكورة هنا؛ راجع صفحته على Basis.`;
assert.deepEqual(trimHistory([{ role: "user", content: Q }, { role: "assistant", content: A }]).map((m) => m.content), [Q, A], "the last exchange is kept whole");
const long = trimHistory([{ role: "user", content: "x" }, { role: "assistant", content: "y" }, { role: "user", content: Q }, { role: "assistant", content: `${A}\n${A}\n${A}` }]);
assert.equal(long.length, 2, "a long last answer keeps its question");
assert.equal(long[0].content, Q);
assert.ok(long[1].content.length > 0 && A.startsWith(long[1].content.slice(0, 200)), "and is shortened, not dropped");
assert.ok(long.reduce((n, m) => n + estimateTokens(m.content), 0) <= MAX_HISTORY_TOKENS);
const short = trimHistory([{ role: "user", content: "ما أفضل هاتف؟" }, { role: "assistant", content: "[[pixel-10a]] هو الأفضل." }, { role: "system", content: "x" }]);
assert.equal(short.length, 2, "a short conversation is kept; other roles are dropped");

// 4. The prompt is built per question: an index line naming every phone, the rankings, and catalog lines for
// the phones the question names, every ranked phone, then the rest while they fit. The largest possible request
// fits the free tier's limit in both languages, with or without the Arabic file.
const list: PhoneData[] = JSON.parse(JSON.stringify(phones));
const ar: ArabicText = JSON.parse(JSON.stringify(advisorArabicFile(phones))).phones;
const worst = (tokens: number) => tokens + MAX_QUESTION_TOKENS + MAX_HISTORY_TOKENS + FORMAT_TOKENS + ANSWER_TOKENS + MARGIN_TOKENS;
const pres = { en: prepare(list, "en", ar), ar: prepare(list, "ar", ar), fallback: prepare(list, "ar", {}) };
const slugs = phones.map((p) => p.identity.slug);
const lines = (s: string, from: string) => s.slice(s.lastIndexOf(from)).split("\n").slice(1);
const catalogOf = (r: PromptResult) => lines(r.system, "Catalog (");
const lineFor = (r: PromptResult, slug: string) => catalogOf(r).find((l) => l.startsWith(`[[${slug}]] `));

// The costliest question: it names MAX_MENTIONED phones that aren't in any ranking (so each adds a line the
// ranked phones don't already cover), the longest lines first, with a full history.
const costliest = (pre: ReturnType<typeof prepare>) => {
  const extra = slugs
    .filter((s) => !(pre.rankCount.get(s) ?? 0))
    .sort((a, b) => {
      const len = (s: string) => {
        const g = pre.segs.get(s)!;
        return estimateTokens(g.head + g.best + g.weak);
      };
      return len(b) - len(a);
    });
  const named = [...extra, ...slugs].filter((s, i, all) => all.indexOf(s) === i).slice(0, MAX_MENTIONED);
  return { question: named.map((s) => `[[${s}]]`).join(" "), named };
};
const QUESTIONS: Record<string, { q: string; h?: Message[] }> = {
  none: { q: "" },
  battery: { q: "Best battery phone under $400?" },
  camera: { q: "ما أفضل هاتف للتصوير بأقل من 800 دولار؟" },
};
const results: Record<string, Record<string, PromptResult>> = {};
for (const [k, pre] of Object.entries(pres)) {
  const c = costliest(pre);
  results[k] = { costliest: systemPrompt(pre, c.question, []) };
  for (const [name, { q, h }] of Object.entries(QUESTIONS)) results[k][name] = systemPrompt(pre, q, h ?? []);
  for (const [name, b] of Object.entries(results[k])) {
    // Over budget is a capacity limit, not a data error: don't remove phones to pass. Make room in prompt.ts
    // (TOP_PER_RANGE, MAX_MENTIONED, MAX_HISTORY_TOKENS, the catalog line format).
    assert.ok(
      b.fits && b.tokens <= PROMPT_BUDGET,
      `Ask Basis capacity: the ${k} prompt (${name} question) is about ${b.tokens} tokens, over its ${PROMPT_BUDGET} budget. This is not a data error; ` +
        "don't remove phones. Make room in supabase/functions/advisor/prompt.ts (TOP_PER_RANGE, MAX_MENTIONED, MAX_HISTORY_TOKENS, the catalog line format).",
    );
    assert.ok(worst(b.tokens) <= REQUEST_LIMIT, `${k} ${name}: the largest request would be about ${worst(b.tokens)} tokens`);
  }
  for (const s of c.named) assert.ok(lineFor(results[k].costliest, s), `${k}: ${s} is named in the costliest question but has no catalog line`);
}

// 5. Every prompt has the index (every phone, once), a line for every phone that is first in a ranking (the model
// may call it "best") and for every phone the question names, with that phone's weakness where it has one.
for (const [k, pre] of Object.entries(pres)) {
  for (const [name, r] of Object.entries(results[k])) {
    const indexLine = r.system.split("\n").find((l) => l.startsWith(pre.index.slice(0, 8)))!;
    const listed = (indexLine.match(/\[\[[a-z0-9-]+\]\]/g) ?? []).map((l) => l.slice(2, -2));
    assert.deepEqual([...listed].sort(), [...slugs].sort(), `${k} ${name}: the index must list every phone once`);
    for (const s of pre.firsts) assert.ok(lineFor(r, s), `${k} ${name}: ${s} is first in a ranking but has no catalog line`);
    for (const s of r.mentioned) {
      const line = lineFor(r, s);
      assert.ok(line, `${k} ${name}: ${s} is named but has no catalog line`);
      const weak = k === "en" ? phones.find((p) => p.identity.slug === s)!.weaknesses[0] : (k === "ar" ? ar[s]?.weakness : undefined) ?? phones.find((p) => p.identity.slug === s)!.weaknesses[0];
      if (weak) assert.ok(line!.endsWith(`: ${weak}`), `${k} ${name}: ${s} is named, so it keeps its weakness`);
    }
    const cat = catalogOf(r);
    assert.equal(new Set(cat).size, cat.length, `${k} ${name}: a catalog line is repeated`);
    assert.deepEqual(cat.map((l) => l.match(/^\[\[([a-z0-9-]+)\]\]/)![1]), r.chosen, `${k} ${name}: chosen matches the catalog`);
  }
}

// Finding the phones a question names: links, names in any case, without the brand, "+" as plus, Arabic spellings
// and digits, follow-ups through the history's links; never a match inside other words.
const mentions = (q: string, h: Message[] = [], pre = pres.en) => systemPrompt(pre, q, h).mentioned;
assert.deepEqual(mentions("Which is better, [[pixel-10-pro]] or [[galaxy-s26]]?"), ["pixel-10-pro", "galaxy-s26"]);
assert.deepEqual(mentions("Is the Galaxy S26 Ultra better than the Pixel 10 Pro XL?"), ["galaxy-s26-ultra", "pixel-10-pro-xl"], "the longer name wins");
assert.deepEqual(mentions("S26 Ultra or Reno 16 or Z Flip 8?"), ["galaxy-s26-ultra", "oppo-reno16", "galaxy-z-flip8"], "names without the brand");
assert.deepEqual(mentions("Redmi Note 15 Pro+ or iPhone 17 Pro Max"), ["redmi-note-15-pro-plus", "iphone-17-pro-max"], "+ reads as plus");
assert.deepEqual(mentions("هل جالكسي اس ٢٦ الترا أفضل من ايفون ١٧ برو ماكس؟", [], pres.ar), ["galaxy-s26-ultra", "iphone-17-pro-max"], "Arabic spellings and digits");
assert.deepEqual(mentions("Best phone under 10 and a half thousand?"), [], "no match inside other words (10a)");
assert.deepEqual(mentions("هل بالايفون ١٧ برو ماكس أفضل أم سامسونغ جالاكسي اس ٢٦؟", [], pres.ar), ["iphone-17-pro-max", "galaxy-s26"], "Arabic prefixes and other spellings");
assert.deepEqual(mentions("Best battery phone under $400?"), []);
assert.deepEqual(
  mentions("وماذا عن بطاريته؟", [{ role: "user", content: "ما أفضل هاتف للتصوير؟" }, { role: "assistant", content: "[[iphone-duo]] يملك أعلى تقييم." }], pres.ar),
  ["iphone-duo"],
  "a follow-up gets the phones of the last answer",
);
assert.equal(mentions(slugs.map((s) => `[[${s}]]`).join(" ")).length, MAX_MENTIONED, "named phones are capped");
// A phone in no ranking, named, gets its line even when the rest of the catalog is full.
const unranked = slugs.filter((s) => !(pres.ar.rankCount.get(s) ?? 0));
for (const s of unranked) assert.ok(lineFor(systemPrompt(pres.ar, `[[${s}]]`, []), s), `ar: named unranked ${s} gets a line`);

// 6. The data sections carry the same links, scores and prices in the same order; only labels differ.
const facts = (line: string) => line.match(/\[\[[a-z0-9-]+\]\]|\d+(?:\.\d+)?/g) ?? [];
const head = (line: string) => line.split(" | ").slice(0, 5).join(" | ");
for (const name of Object.keys(QUESTIONS)) {
  const en = results.en[name];
  const arP = results.ar[name];
  // Rankings carry scores only at the richest detail, so compare links when the two differ.
  const rank = (r: PromptResult) => lines(r.system, "Rankings (").slice(0, 7).map((l) => (en.detail.scores === arP.detail.scores ? facts(l) : l.match(/\[\[[a-z0-9-]+\]\]/g)));
  assert.deepEqual(rank(arP), rank(en), `${name}: the rankings differ between English and Arabic`);
  const enCat = catalogOf(en);
  const arCat = catalogOf(arP);
  const both = en.chosen.filter((s) => arP.chosen.includes(s));
  assert.deepEqual(arP.chosen.filter((s) => both.includes(s)), both, `${name}: catalog order differs`);
  for (const s of both) assert.deepEqual(facts(head(arCat.find((l) => l.startsWith(`[[${s}]] `))!)), facts(head(enCat.find((l) => l.startsWith(`[[${s}]] `))!)), `${name}: ${s} differs`);
}

// 7. The Arabic prompt has no English labels to copy into an answer. Only what this code writes is checked: the
// rankings (links taken out), each catalog line's price, screen, overall and area scores and its note labels,
// and the example answer. Note text isn't (a note not yet translated stays in English by design).
const labels = /\b(photo|photography|video|gaming|battery|work|productivity|travel|value|overall|best for|weakness|n\/a|no price|about|converted from|under|in|Trade-off)\b/i;
const noLinks = (s: string) => s.replace(/\[\[[a-z0-9-]+\]\]/g, "");
for (const p of [...Object.values(results.ar), ...Object.values(results.fallback)]) {
  for (const l of lines(p.system, "Rankings (").slice(0, 7)) assert.doesNotMatch(noLinks(l), labels, `English label in Arabic ranking: ${l}`);
  for (const l of catalogOf(p)) {
    const fields = l.split(" | ").slice(1);
    assert.doesNotMatch([...fields.slice(0, 4), ...fields.slice(4).map((f) => f.split(":")[0])].join(" | "), labels, `English label in Arabic catalog: ${l}`);
  }
  const example = p.system.slice(p.system.indexOf("Example answer:") + 15, p.system.indexOf("الفهرس ("));
  assert.doesNotMatch(noLinks(example), labels, "English in the Arabic example answer");
  assert.ok(example.trim().split("\n").at(-1)!.startsWith("المقابل:"), "the Arabic example ends with المقابل:");
}

// 8. Notes are whole sentences, only where the prompt says they are, and the example only shows what the catalog has.
for (const [k, rs] of Object.entries(results)) {
  for (const [name, p] of Object.entries(rs)) {
    const example = p.system.slice(p.system.indexOf("Example answer:"), p.system.lastIndexOf("Rankings ("));
    for (const s of p.chosen) {
      const ph = phones.find((x) => x.identity.slug === s)!;
      const line = lineFor(p, s)!;
      const weak = (k === "ar" && ar[s]?.weakness) || ph.weaknesses[0];
      const has = p.detail.weaknesses.has(s) && !!weak;
      assert.equal(line.endsWith(`: ${weak}`), has, `${k} ${name} ${s}: weakness ${has ? "missing or cut" : "not expected"}`);
    }
    if (!p.detail.bestFor) assert.ok(!example.includes("Best for") && !example.includes("الأفضل لـ"), `${k}: no best-for line in the example`);
    if (!p.detail.weaknesses.size) assert.ok(!/weakness|\| ضعف:/.test(p.system.slice(p.system.lastIndexOf("Catalog ("))), `${k}: no weakness column`);
  }
}
const missing = phones.filter((p) => !ar[p.identity.slug]?.bestFor || !ar[p.identity.slug]?.weakness).map((p) => p.identity.slug);
if (missing.length) console.warn(`Advisor: no Arabic best-for or weakness yet for ${missing.join(", ")} (the English is used).`);

// 9. Headroom: how many more phones (copies of the current ones) the costliest Arabic and English questions
// still fit with. Each phone now costs only its index entry; the rankings stay at most 3 per area and range.
const withCopies = (lang: Lang, n: number) => {
  const extra = Array.from({ length: n }, (_, i) => {
    const p: PhoneData = JSON.parse(JSON.stringify(list[i % list.length]));
    p.identity.slug = `${p.identity.slug}-copy-${i}`;
    return p;
  });
  const ar2 = { ...ar, ...Object.fromEntries(extra.map((p, i) => [p.identity.slug, ar[list[i % list.length].identity.slug]])) };
  const pre = prepare([...list, ...extra], lang, ar2);
  return systemPrompt(pre, costliest(pre).question, []);
};
// Two numbers: how many more phones before a plain question loses a detail level (ranking scores, then "best
// for", then weaknesses), and before the costliest question no longer fits (the build would fail). Copies tie
// with the phones they copy, so they model the index growing better than new phones entering the rankings.
const plainWith = (lang: Lang, n: number) => {
  const pre = withPre(lang, n);
  return systemPrompt(pre, QUESTIONS.battery.q, []);
};
const withPre = (lang: Lang, n: number) => {
  const extra = Array.from({ length: n }, (_, i) => {
    const p: PhoneData = JSON.parse(JSON.stringify(list[i % list.length]));
    p.identity.slug = `${p.identity.slug}-copy-${i}`;
    return p;
  });
  const ar2 = { ...ar, ...Object.fromEntries(extra.map((p, i) => [p.identity.slug, ar[list[i % list.length].identity.slug]])) };
  return prepare([...list, ...extra], lang, ar2);
};
const level = (d: PromptResult["detail"]) => (d.scores ? 3 : 0) + (d.bestFor ? 2 : 0) + (d.weaknesses.size ? 1 : 0);
const search = (ok: (n: number) => boolean) => {
  let lo = 0;
  let hi = 2000;
  if (ok(hi)) return `${hi}+`;
  while (hi - lo > 5) {
    const mid = Math.floor((lo + hi) / 2);
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return `about ${lo}`;
};
const headroom = (lang: Lang) => {
  const now = level(results[lang].battery.detail);
  return { detail: search((n) => level(plainWith(lang, n).detail) >= now), fail: search((n) => withCopies(lang, n).fits) };
};
const room = { en: headroom("en"), ar: headroom("ar") };
// Far past the last-resort trim, named phones and every phone first in a ranking still get lines.
for (const lang of ["en", "ar"] as Lang[]) {
  const pre = withPre(lang, 150);
  const c = costliest(pre);
  const r = systemPrompt(pre, c.question, []);
  for (const s of [...c.named, ...pre.firsts]) assert.ok(lineFor(r, s), `${lang} +150 phones: ${s} lost its catalog line`);
}
// With 50 more phones, the phones a question names still keep their weakness: unnamed ranked phones give way first.
for (const lang of ["en", "ar"] as Lang[]) {
  const pre = withPre(lang, 50);
  const c = costliest(pre);
  const r = systemPrompt(pre, c.question, []);
  assert.ok(r.fits, `${lang} +50 phones: over budget`);
  for (const s of c.named) assert.ok(lineFor(r, s)!.endsWith(pre.segs.get(s)!.weak), `${lang} +50 phones: named ${s} lost its weakness`);
}

const show = (k: Lang) => {
  const b = results[k].battery;
  const c = results[k].costliest;
  return (
    `${k} ~${b.tokens} tokens for a plain question (${b.chosen.length}/${phones.length} catalog lines, weaknesses on ${b.chosen.filter((x) => b.detail.weaknesses.has(x)).length}${b.detail.bestFor ? " + best for" : ""}${b.detail.scores ? " + ranking scores" : ""}), ` +
    `costliest ~${c.tokens} (largest request ~${worst(c.tokens)} of ${REQUEST_LIMIT}); keeps this detail for ${room[k].detail} more phones, fits ${room[k].fail} more`
  );
};
console.log(`Advisor prompts OK (estimated): ${show("en")}; ${show("ar")}.`);
