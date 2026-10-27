// Tests for the Ask Basis system prompts (supabase/functions/advisor/prompt.ts), built from the local data
// exactly as the function builds them from the published phones.json and phones-ar.json.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { advisorArabicFile } from "../lib/advisor-ar.ts";
import { estimateTokens, isArabic, MAX_PROMPT_CHARS, MAX_PROMPT_TOKENS_AR, systemPrompt } from "../supabase/functions/advisor/prompt.ts";

// 1. Which prompt a question gets.
assert.ok(isArabic("ما أفضل هاتف للبطارية؟"));
assert.ok(isArabic("best phone تحت 500 دولار"), "a mixed question counts as Arabic");
assert.ok(!isArabic("Best camera under $600?"));
assert.ok(!isArabic("Which is better, [[pixel-10-pro]] or [[galaxy-s26]]?"));

// 2. Both prompts fit the free tier's request limit.
// The phones.json the function reads is JSON, so build from a JSON round trip like it does.
const list = JSON.parse(JSON.stringify(phones));
const ar = JSON.parse(JSON.stringify(advisorArabicFile(phones))).phones;
const en = systemPrompt(list, "en", ar);
const arP = systemPrompt(list, "ar", ar);
assert.ok(en.fits && en.system.length <= MAX_PROMPT_CHARS, `English prompt is ${en.system.length} characters`);
assert.ok(arP.fits && estimateTokens(arP.system) <= MAX_PROMPT_TOKENS_AR, `Arabic prompt is about ${estimateTokens(arP.system)} tokens`);
assert.ok(estimateTokens("ب".repeat(120)) > estimateTokens("b".repeat(120)), "Arabic letters count as more tokens than Latin ones");
if (!arP.detail[1]) console.warn("Advisor: the Arabic prompt had to drop the weakness notes to fit; its المقابل: lines will say not measured.");

// 3. The data sections carry the same links, scores and prices in the same order; only labels differ.
// (lastIndexOf: the Arabic rules mention الكتالوج before the catalog itself.)
const data = (s: string, from: string) => s.slice(s.lastIndexOf(from)).split("\n").slice(1);
const rankEn = data(en.system, "Rankings (").slice(0, 7);
const rankAr = data(arP.system, "الترتيب (").slice(0, 7);
const catEn = data(en.system, "Catalog (");
const catAr = data(arP.system, "الكتالوج (");
assert.equal(catEn.length, phones.length);
assert.equal(catAr.length, phones.length);
// Links and numbers, in order: the link, price, screen, overall and area scores. The name may hold digits and
// the notes are left out (they can be cut at different lengths; scripts/check-i18n.ts checks a translation
// keeps its numbers).
const facts = (line: string) => line.match(/\[\[[a-z0-9-]+\]\]|\d+(?:\.\d+)?/g) ?? [];
const head = (line: string) => {
  const [first, ...rest] = line.split(" | ");
  return [first.match(/^\[\[[a-z0-9-]+\]\]/)?.[0] ?? "", ...rest.slice(0, 4)].join(" | ");
};
assert.equal(rankAr.length, rankEn.length);
rankEn.forEach((l, i) => assert.deepEqual(facts(rankAr[i]), facts(l), `ranking line ${i + 1} differs`));
catEn.forEach((l, i) => assert.deepEqual(facts(head(catAr[i])), facts(head(l)), `catalog line ${i + 1} differs`));
// The link and name are the same in both (brand and model stay as written).
catEn.forEach((l, i) => assert.equal(catAr[i].split(" | ")[0], l.split(" | ")[0]));
// Every link and score in the English prompt's data appears in the Arabic one.
const all = (lines: string[]) => new Set(lines.flatMap((l) => facts(head(l))));
const arFacts = all([...rankAr, ...catAr]);
for (const f of all([...rankEn, ...catEn])) assert.ok(arFacts.has(f), `${f} is missing from the Arabic prompt`);

// 4. The Arabic prompt has no English labels to copy into an answer. Only what this code writes is checked:
// the rankings (links taken out), each catalog line's price, screen, overall and area scores and its note
// labels, and the example answer. Phone names and note text are not (a note not yet translated stays in
// English by design, and a translation may quote a product name); the rules name "battery", "value" and
// "Trade-off" as words not to write.
const labels = /\b(photo|photography|video|gaming|battery|work|productivity|travel|value|overall|best for|weakness|n\/a|no price|about|converted from|under|in|Trade-off)\b/i;
const noLinks = (s: string) => s.replace(/\[\[[a-z0-9-]+\]\]/g, "");
for (const l of rankAr) assert.doesNotMatch(noLinks(l), labels, `English label in Arabic ranking: ${l}`);
for (const l of catAr) {
  const fields = l.split(" | ").slice(1);
  const generated = [...fields.slice(0, 4), ...fields.slice(4).map((f) => f.split(":")[0])].join(" | ");
  assert.doesNotMatch(generated, labels, `English label in Arabic catalog: ${l}`);
}
const example = arP.system.slice(arP.system.indexOf("مثال على إجابة:"), arP.system.lastIndexOf("الترتيب ("));
assert.doesNotMatch(noLinks(example), labels);
assert.ok(example.trim().split("\n").at(-1)!.startsWith("المقابل:"), "the Arabic example ends with المقابل:");
// The example only shows notes the catalog carries, so the model isn't taught to make one up.
if (!arP.detail[0]) assert.ok(!example.includes("الأفضل لـ"), "no best-for line in the example when the catalog has none");
if (!arP.detail[1]) assert.ok(!catAr.some((l) => l.includes("نقطة الضعف")), "no weakness notes when they were dropped");
// Every phone's notes have an Arabic translation (otherwise the English is used, which is allowed but worth knowing).
const missing = phones.filter((p) => !ar[p.identity.slug]?.bestFor || !ar[p.identity.slug]?.weakness).map((p) => p.identity.slug);
if (missing.length) console.warn(`Advisor: no Arabic best-for or weakness yet for ${missing.join(", ")} (the English is used).`);

console.log(
  `Advisor prompts OK: English ${en.system.length} characters (notes ${en.detail.join("/")}), ` +
    `Arabic ${arP.system.length} characters, ~${estimateTokens(arP.system)} tokens estimated of ${MAX_PROMPT_TOKENS_AR} (notes ${arP.detail.join("/")}).`,
);
