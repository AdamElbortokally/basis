// Arabic nouns after a number: 3 to 10 plural, 11 to 99 singular accusative, one and two as words, and never a changed figure.
import assert from "node:assert/strict";
import { countAr, t } from "../lib/i18n.ts";

const CASES: [string, string][] = [
  ["3 هواتف", "3 هواتف"],
  ["10 هواتف", "10 هواتف"],
  ["11 هواتف", "11 هاتفًا"],
  ["45 هواتف", "45 هاتفًا"],
  ["102 هواتف على Basis", "102 هاتف على Basis"],
  ["103 هواتف", "103 هواتف"],
  ["2 هواتف", "هاتفان"],
  ["لـ 1 عوامل", "لعامل واحد"],
  ["لـ 2 عوامل", "لعاملين"],
  ["لـ 5 عوامل", "لـ 5 عوامل"],
  ["مبنية على 1 من 2 عوامل", "مبنية على 1 من عاملين"],
  ["كل هاتف يتقدم في 2 مجالات.", "كل هاتف يتقدم في مجالين."],
  ["13,500 نقاط Geekbench 6", "13,500 نقطة Geekbench 6"],
  ["27 ساعات (درجة)", "27 ساعة (درجة)"],
  ["الشاحن والكابل: 6 أشهر", "الشاحن والكابل: 6 أشهر"],
  ["الهاتف: 24 أشهر", "الهاتف: 24 شهرًا"],
  ["44 ساعات و10 دقائق", "44 ساعة و10 دقائق"],
  ["41 ساعات و23 دقائق", "41 ساعة و23 دقيقة"],
  // Strings written with the 11-to-99 form.
  ["لدى 6 من أصل 10 هاتفًا بسعر إطلاق", "لدى 6 من أصل 10 هواتف بسعر إطلاق"],
  ["أفضل 8 من أصل 9 هاتفًا مصنّفًا.", "أفضل 8 من أصل 9 هواتف مصنّفة."],
  ["رقم 1 من بين 4 هاتفًا مطابقًا", "رقم 1 من بين 4 هواتف مطابقة"],
  ["عرض 12 من 102 هاتفًا.", "عرض 12 من 102 هاتف."],
  ["أفضل 8 من أصل 100 هاتفًا مصنّفًا.", "أفضل 8 من أصل 100 هاتف مصنّف."],
  ["عبر 103 هاتفًا", "عبر 103 هواتف"],
  ["عبر 111 هاتفًا", "عبر 111 هاتفًا"],
  ["أفضل 8 من أصل 45 هاتفًا مصنّفًا.", "أفضل 8 من أصل 45 هاتفًا مصنّفًا."],
  // Decimals and clock times are left as written.
  ["نحو 3.5 ساعات", "نحو 3.5 ساعات"],
  ["15:38 ساعات", "15:38 ساعات"],
  ["1–2 سنوات", "1–2 سنوات"],
];
for (const [given, want] of CASES) assert.equal(countAr(given), want, given);
assert.equal(t("ar", "{n} phones on Basis", { n: 45 }), "45 هاتفًا على Basis");
assert.equal(t("en", "{n} phones on Basis", { n: 45 }), "45 phones on Basis");
// Text passed in as a value, such as a quote from a shop listing, is never reworded.
const quote = "ضمان 2 سنوات";
const quoted = t("ar", "{saving} since {date}", { saving: quote, date: "x" });
assert.ok(quoted.includes(quote), quoted);
console.log(`✓ Arabic counts: ${CASES.length} number forms`);
