// Figures in Arabic text: marked so they read left to right, with not one visible character changed.
import assert from "node:assert/strict";
import { phones } from "../data/phones/index.ts";
import { ltrFigures, withoutMarks } from "../lib/bidi.ts";
import { AR } from "../lib/i18n-ar.ts";
import { EXPLAINERS_AR } from "../data/explainers-ar.ts";
import { changesFeed } from "../lib/changes-feed.ts";
import { t, tPlain } from "../lib/i18n.ts";
import { xt, xtPlain } from "../lib/learn.ts";
import { localizePhone, localizePhonePlain } from "../lib/localize.ts";
import { pageText, phoneText } from "../lib/seo.ts";

const show = (s: string) => ltrFigures(s).replace(/\u2066/g, "[[").replace(/\u2069/g, "]]");
const cases: [string, string][] = [
  ["متكيف 1–120Hz", "متكيف [[1–120Hz]]"],
  ["1080 × 2340", "[[1080 × 2340]]"],
  ["بدقة 1.5K (2756 x 1268) بعمق 12-bit، HDR10+ وDolby Vision", "بدقة [[1.5K (2756 x 1268)]] بعمق [[12-bit]]، [[HDR10+]] وDolby Vision"],
  ["1,383 nits (اختبار GSMArena)", "[[1,383 nits]] (اختبار GSMArena)"],
  ['مستشعر 1/1.55" مع OIS', 'مستشعر [[1/1.55"]] مع OIS'],
  ["62% في 30 دقيقة؛ ممتلئ عند 1:04", "62% في 30 دقيقة؛ ممتلئ عند 1:04"],
  ["تقريب 4x \u200f(100 mm، 48MP)", "تقريب [[4x]] \u200f([[100 mm]]، [[48MP]])"],
  ["120 Hz \u200f(60–120Hz)", "[[120 Hz]] \u200f[[(60–120Hz)]]"],
  ["FHD+ مقاس 6.3 بوصة", "[[FHD+]] مقاس 6.3 بوصة"],
  ["سبع سنوات", "سبع سنوات"],
];
for (const [text, want] of cases) assert.equal(show(text), want);

for (const p of phones) {
  const page = JSON.stringify(localizePhone(p, "ar"));
  const plain = JSON.stringify(localizePhonePlain(p, "ar"));
  assert.equal(withoutMarks(page), plain, `${p.identity.slug}: a visible character changed`);
  assert.ok(!/[\u2066\u2069]/.test(plain), `${p.identity.slug}: marks in the plain text`);
  assert.ok(!/\u2066[^\u2069]*\u2066|\u2069[^\u2066]*\u2069/.test(page), `${p.identity.slug}: a mark is not closed`);
  assert.equal(localizePhone(p, "en"), p, `${p.identity.slug}: English is untouched`);
}
// Interface sentences and articles: the same rules, and placeholders stay whole for rich().
const MARKS = /[\u2066\u2069]/;
for (const en of Object.keys(AR)) {
  const page = t("ar", en);
  assert.equal(withoutMarks(page), tPlain("ar", en), `"${en}": a visible character changed`);
  assert.deepEqual(page.match(/\{\w+\}/g), tPlain("ar", en).match(/\{\w+\}/g), `"${en}": a placeholder changed`);
  assert.equal(ltrFigures(page), page, `"${en}": marking twice changes it`);
  assert.equal(t("en", en), en);
}
for (const en of Object.keys(EXPLAINERS_AR)) assert.equal(withoutMarks(xt("ar", en)), xtPlain("ar", en), `"${en}": a visible character changed`);
assert.equal(show(tPlain("ar", "10/10 on the whole-market scale")), tPlain("ar", "10/10 on the whole-market scale"));

// Search titles and feeds stay plain.
for (const p of phones) assert.ok(!MARKS.test(Object.values(phoneText(p, "ar")).join()), `${p.identity.slug}: marks in the search title`);
for (const path of ["/", "/phones/", "/learn/", "/methodology/"]) assert.ok(!MARKS.test(Object.values(pageText("ar", path)).join()), `${path}: marks in the search title`);
assert.ok(!MARKS.test(changesFeed("ar")), "marks in the changes feed");

console.log(`Arabic figures OK: ${cases.length} cases, ${phones.length} phones, ${Object.keys(AR).length} interface strings, ${Object.keys(EXPLAINERS_AR).length} article sentences.`);
