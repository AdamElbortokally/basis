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
  MAX_QUESTION,
  MAX_QUESTION_TOKENS,
  PROMPT_BUDGET,
  questionError,
  REQUEST_LIMIT,
  systemPrompt,
  trimHistory,
  type ArabicText,
  type Lang,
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

// 4. The largest possible request fits the free tier's limit, in both languages, with or without the Arabic file.
const list: PhoneData[] = JSON.parse(JSON.stringify(phones));
const ar: ArabicText = JSON.parse(JSON.stringify(advisorArabicFile(phones))).phones;
const worst = (tokens: number) => tokens + MAX_QUESTION_TOKENS + MAX_HISTORY_TOKENS + FORMAT_TOKENS + ANSWER_TOKENS + MARGIN_TOKENS;
const built = { en: systemPrompt(list, "en", ar), ar: systemPrompt(list, "ar", ar), fallback: systemPrompt(list, "ar", {}) };
for (const [k, b] of Object.entries(built)) {
  // Over budget is a capacity limit, not a data error: don't remove phones to pass. Make room in prompt.ts
  // (TOP_PER_RANGE, MAX_HISTORY_TOKENS, the catalog line format).
  assert.ok(
    b.fits && b.tokens <= PROMPT_BUDGET,
    `Ask Basis capacity: the ${k} prompt is about ${b.tokens} tokens, over its ${PROMPT_BUDGET} budget. This is not a data error; ` +
      "don't remove phones. Make room in supabase/functions/advisor/prompt.ts (TOP_PER_RANGE, MAX_HISTORY_TOKENS, the catalog line format).",
  );
  assert.ok(worst(b.tokens) <= REQUEST_LIMIT, `${k}: the largest request would be about ${worst(b.tokens)} tokens`);
}
const en = built.en;
const arP = built.ar;

// 5. The data sections carry the same links, scores and prices in the same order; only labels differ.
const lines = (s: string, from: string) => s.slice(s.lastIndexOf(from)).split("\n").slice(1);
const rankEn = lines(en.system, "Rankings (").slice(0, 7);
const rankAr = lines(arP.system, "Rankings (").slice(0, 7);
const catEn = lines(en.system, "Catalog (");
const catAr = lines(arP.system, "Catalog (");
assert.equal(catEn.length, phones.length);
assert.equal(catAr.length, phones.length);
// Links and numbers, in order: the link, price, screen, overall and area scores (the notes differ by language).
const facts = (line: string) => line.match(/\[\[[a-z0-9-]+\]\]|\d+(?:\.\d+)?/g) ?? [];
const head = (line: string) => line.split(" | ").slice(0, 5).join(" | ");
rankEn.forEach((l, i) => assert.deepEqual(facts(rankAr[i]), facts(l), `ranking line ${i + 1} differs`));
catEn.forEach((l, i) => assert.deepEqual(facts(head(catAr[i])), facts(head(l)), `catalog line ${i + 1} differs`));
const all = (ls: string[]) => new Set(ls.flatMap((l) => facts(head(l))));
const arFacts = all([...rankAr, ...catAr]);
for (const f of all([...rankEn, ...catEn])) assert.ok(arFacts.has(f), `${f} is missing from the Arabic prompt`);

// 6. The Arabic prompt has no English labels to copy into an answer. Only what this code writes is checked: the
// rankings (links taken out), each catalog line's price, screen, overall and area scores and its note labels,
// and the example answer. Note text isn't (a note not yet translated stays in English by design).
const labels = /\b(photo|photography|video|gaming|battery|work|productivity|travel|value|overall|best for|weakness|n\/a|no price|about|converted from|under|in|Trade-off)\b/i;
const noLinks = (s: string) => s.replace(/\[\[[a-z0-9-]+\]\]/g, "");
for (const p of [arP, built.fallback]) {
  for (const l of lines(p.system, "Rankings (").slice(0, 7)) assert.doesNotMatch(noLinks(l), labels, `English label in Arabic ranking: ${l}`);
  for (const l of lines(p.system, "Catalog (")) {
    const fields = l.split(" | ").slice(1);
    assert.doesNotMatch([...fields.slice(0, 4), ...fields.slice(4).map((f) => f.split(":")[0])].join(" | "), labels, `English label in Arabic catalog: ${l}`);
  }
  const example = p.system.slice(p.system.indexOf("Example answer:") + 15, p.system.lastIndexOf("Rankings ("));
  assert.doesNotMatch(noLinks(example), labels, "English in the Arabic example answer");
  assert.ok(example.trim().split("\n").at(-1)!.startsWith("المقابل:"), "the Arabic example ends with المقابل:");
}

// 7. Notes are whole sentences, only where the prompt says they are, and the example only shows what the catalog has.
for (const [lang, p] of [["en", en], ["ar", arP]] as [Lang, typeof en][]) {
  const cat = lines(p.system, "Catalog (");
  const example = p.system.slice(p.system.indexOf("Example answer:"), p.system.lastIndexOf("Rankings ("));
  for (const ph of phones) {
    const line = cat.find((l) => l.startsWith(`[[${ph.identity.slug}]] `))!;
    const weak = lang === "ar" ? ar[ph.identity.slug]?.weakness ?? ph.weaknesses[0] : ph.weaknesses[0];
    const has = p.detail.weaknesses.has(ph.identity.slug);
    assert.equal(line.endsWith(`: ${weak}`), has, `${lang} ${ph.identity.slug}: weakness ${has ? "missing or cut" : "not expected"}`);
  }
  if (!p.detail.bestFor) assert.ok(!example.includes("Best for") && !example.includes("الأفضل لـ"), `${lang}: no best-for line in the example`);
  if (!p.detail.weaknesses.size) assert.ok(!/weakness|\| ضعف:/.test(p.system.slice(p.system.lastIndexOf("Catalog ("))), `${lang}: no weakness column`);
}
const missing = phones.filter((p) => !ar[p.identity.slug]?.bestFor || !ar[p.identity.slug]?.weakness).map((p) => p.identity.slug);
if (missing.length) console.warn(`Advisor: no Arabic best-for or weakness yet for ${missing.join(", ")} (the English is used).`);

// 8. Headroom: how many more phones (copies of the current ones) fit before notes start to go and before the
// build would fail.
const headroom = (lang: Lang) => {
  let full = -1;
  for (let n = 0; n <= 40; n++) {
    const extra = Array.from({ length: n }, (_, i) => {
      const p: PhoneData = JSON.parse(JSON.stringify(list[i % list.length]));
      p.identity.slug = `${p.identity.slug}-copy-${i}`;
      return p;
    });
    const ar2 = { ...ar, ...Object.fromEntries(extra.map((p, i) => [p.identity.slug, ar[list[i % list.length].identity.slug]])) };
    const b = systemPrompt([...list, ...extra], lang, ar2);
    if (full < 0 && b.detail.weaknesses.size < list.length + n) full = n;
    if (!b.fits) return { full, fail: n };
  }
  return { full, fail: 41 };
};
const room = { en: headroom("en"), ar: headroom("ar") };

const show = (k: string, b: typeof en) =>
  `${k} ~${b.tokens} tokens (largest request ~${worst(b.tokens)} of ${REQUEST_LIMIT}), weaknesses for ${b.detail.weaknesses.size}/${phones.length}` +
  `${b.detail.bestFor ? " + best for" : ""}${b.detail.scores ? " + ranking scores" : ""}; all weaknesses kept for ${room[k as Lang].full - 1} more phones, fits for ${room[k as Lang].fail - 1} more`;
console.log(`Advisor prompts OK (estimated): ${show("en", en)}; ${show("ar", arP)}.`);
