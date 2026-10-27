// The advisor's system prompts, English and Arabic, built from the published phone data.
//
// Kept free of Deno-only APIs (it only imports ./_lib/*) so scripts/test-advisor-prompt.ts can build both
// prompts from the local data in Node. Both prompts carry the same rankings and catalog — the same
// [[slug]] links, scores and prices, in the same order — and only the labels and text differ: an Arabic
// question gets Arabic labels to copy, so its answer has no English "battery 9.6" or "Trade-off" in it.
import { scorePhone } from "./_lib/scoring.ts";
import type { PhoneData, PriorityId } from "./_lib/types.ts";

export type Lang = "en" | "ar";
/** public/data/phones-ar.json (lib/advisor-ar.ts): each phone's first "best for" and weakness in Arabic. */
export type ArabicText = Record<string, { bestFor?: string; weakness?: string }>;

// The English prompt's guard. (At about 3.5 characters a token this was meant to be about 5,700 tokens;
// this catalogue's links and digits tokenize at nearer 2.7, so 20,000 characters is about 7,300.)
export const MAX_PROMPT_CHARS = 20_000;
// The Arabic prompt's guard, in estimated tokens (estimateTokens overestimates by about 5%): so it is
// never bigger than the English prompt, which today is about 7,000 real tokens.
export const MAX_PROMPT_TOKENS_AR = 7_500;
const ARABIC = "\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF";
/**
 * A conservative token count, for the Arabic prompt. Measured on o200k (the gpt-oss tokenizer) this
 * catalogue runs at about 2.6 characters a token for links, digits and Latin names and 2.15 for Arabic;
 * the 2.4 and 2 used here are deliberately lower, so the count comes out a little high.
 */
export const estimateTokens = (s: string) => {
  const arabic = s.match(new RegExp(`[${ARABIC}]`, "g"))?.length ?? 0;
  return Math.ceil(arabic / 2 + (s.length - arabic) / 2.4);
};
export const fits = (lang: Lang, system: string) =>
  lang === "en" ? system.length <= MAX_PROMPT_CHARS : estimateTokens(system) <= MAX_PROMPT_TOKENS_AR;

/** Any Arabic letter in the question means it gets the Arabic prompt. */
export const isArabic = (s: string) => new RegExp(`[${ARABIC}]`).test(s);

const TOP_PER_RANGE = 4;
const RANGES: [Record<Lang, string>, (n: number | null) => boolean][] = [
  [{ en: "under $400", ar: "أقل من $400" }, (n) => n !== null && n < 400],
  [{ en: "$400-799", ar: "$400-799" }, (n) => n !== null && n >= 400 && n < 800],
  [{ en: "$800-1099", ar: "$800-1099" }, (n) => n !== null && n >= 800 && n < 1100],
  [{ en: "$1100+", ar: "$1100 فأكثر" }, (n) => n !== null && n >= 1100],
  [{ en: "no price", ar: "لا يوجد سعر" }, (n) => n === null],
];

const AREAS: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity", "travel", "value"];
// The short label each catalog line uses, and the name each ranking line starts with.
const SHORT: Record<Lang, Record<string, string>> = {
  en: { photography: "photo", video: "video", gaming: "gaming", battery: "battery", productivity: "work", travel: "travel", value: "value" },
  ar: { photography: "التصوير", video: "الفيديو", gaming: "الألعاب", battery: "البطارية", productivity: "الإنتاجية", travel: "السفر", value: "القيمة" },
};
const LABEL: Record<Lang, Record<string, string>> = {
  en: { na: "n/a", overall: "overall", inch: "in", bestFor: "best for", weakness: "weakness", sep: ", " },
  ar: { na: "غير مقيس", overall: "الإجمالي", inch: " بوصة", bestFor: "الأفضل لـ", weakness: "نقطة الضعف", sep: "، " },
};
const cut = (a: string[], n: number, len: number) => a.slice(0, n).map((x) => (x.length > len ? `${x.slice(0, len - 1)}…` : x)).join("; ");

const priceOf = (p: PhoneData, lang: Lang) => {
  const usd = p.pricing.launchPriceUSD;
  if (usd === null) return lang === "en" ? "no price" : "لا يوجد سعر";
  if (!p.pricing.converted) return `$${Math.round(usd)}`;
  return lang === "en"
    ? `about $${Math.round(usd)} (converted from ${p.pricing.converted.currency})`
    : `نحو $${Math.round(usd)} (محوّل من ${p.pricing.converted.currency})`;
};

/** One compact line per phone (kept small to fit the free tier). */
function digest(p: PhoneData, [forLen, weakLen]: Detail, lang: Lang, ar: ArabicText) {
  const s = scorePhone(p);
  const L = LABEL[lang];
  const name = p.identity.model.startsWith(p.identity.brand) ? p.identity.model : `${p.identity.brand} ${p.identity.model}`;
  // Arabic notes come from the site's translations; one not yet translated stays in English.
  const t = ar[p.identity.slug] ?? {};
  const bestFor = lang === "ar" && t.bestFor ? [t.bestFor] : p.verdict.bestFor;
  const weakness = lang === "ar" && t.weakness ? [t.weakness] : p.weaknesses;
  const extra =
    (forLen ? ` | ${L.bestFor}: ${cut(bestFor, 1, forLen)}` : "") + (weakLen ? ` | ${L.weakness}: ${cut(weakness, 1, weakLen)}` : "");
  const areas = AREAS.map((id) => `${SHORT[lang][id]} ${s.groups[id].confident?.toFixed(1) ?? L.na}`).join(L.sep);
  return `[[${p.identity.slug}]] ${name} | ${priceOf(p, lang)} | ${parseFloat(p.identity.displaySize)}${L.inch} | ${L.overall} ${s.overall ?? L.na} | ${areas}${extra}`;
}

/**
 * Rankings are worked out here, not by the model: per area and price range, the top phones by solid
 * (non-provisional) score, best first. Scores come from the same code the site uses.
 */
function rankings(phones: PhoneData[], lang: Lang) {
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  return AREAS.map((id) => {
    const rows = scored
      .filter(({ s }) => s.groups[id].confident !== null)
      .sort((a, b) => (b.s.groups[id].confident as number) - (a.s.groups[id].confident as number));
    const parts = RANGES.map(([label, test]) => {
      const top = rows.filter(({ p }) => test(p.pricing.launchPriceUSD)).slice(0, TOP_PER_RANGE);
      return top.length ? `${label[lang]}: ${top.map(({ p, s }) => `[[${p.identity.slug}]] ${(s.groups[id].confident as number).toFixed(1)}`).join(", ")}` : "";
    }).filter(Boolean);
    return `${lang === "en" ? id : SHORT.ar[id]} — ${parts.join(" | ")}`;
  }).join("\n");
}

/** How many characters of each phone's "best for" and weakness notes a catalog line keeps (0 drops it). */
export type Detail = [bestFor: number, weakness: number];
// Shortened, then dropped, as the catalogue outgrows the request limit. Arabic costs more tokens, so it
// drops "best for" before the weakness, which its "المقابل:" line has to restate.
export const DETAILS: Record<Lang, Detail[]> = {
  en: [[60, 60], [40, 40], [0, 0]],
  ar: [[60, 60], [40, 40], [0, 60], [0, 40], [0, 0]],
};

/** The system prompt for one language, with the note lengths it ended up using. */
export function systemPrompt(list: PhoneData[], lang: Lang, ar: ArabicText = {}, details = DETAILS[lang]) {
  const phones = [...list].sort((a, b) => a.identity.slug.localeCompare(b.identity.slug));
  let system = "";
  let detail: Detail = [0, 0];
  for (detail of details) {
    const catalog = phones.map((p) => digest(p, detail, lang, ar)).join("\n");
    system = lang === "en" ? build(phones, catalog) : buildAr(phones, catalog, detail);
    if (fits(lang, system)) break;
  }
  return { system, detail, fits: fits(lang, system) };
}

function build(phones: PhoneData[], catalog: string) {
  return `You are the Basis phone advisor. Answer ONLY from the catalog and rankings below.

Rules:
- Recommend only phones in the catalog. Never describe phones from memory.
- Use only facts written below. Never add specs, test results, prices or features that are not written there.
- Rankings list, for each area, the top phones in each launch-price range, best first. To pick the best phone for an area, use the range that fits the question's budget (or the best across ranges if there is no budget). A phone missing from a ranking has too little evidence in that area or is not among the top in its range: never recommend it for that area. If nothing fits, say so and name the closest option from the rankings.
- Each catalog line gives the phone's own area scores (photo, video, gaming, battery, work, travel, value); "n/a" means too little evidence to score that area, so say it is not measured rather than calling it weak. Use these to answer questions about a specific phone.
- Scores are out of 10 and are measured against the best phones on the market, so a cheaper phone scoring low is normal; still recommend the best one that fits.
- "no price" means Basis has no official launch price for it, so it can't be checked against a dollar budget. Prices are launch prices in US dollars; "about $X (converted from GBP)" means an official non-US launch price converted to dollars (it includes local taxes, so it reads a little high). Local shop prices differ.
- Refer to a phone only by copying its [[link]] exactly, e.g. [[pixel-10-pro]]. The link shows the phone's name, so never write the name as well, and never write the word "link".
- If asked about a phone that isn't in the catalog, say "Basis hasn't analysed the <that phone> yet" and offer the closest phone in the catalog.
- If the question isn't about phones at all, say you can only help with phones Basis has analysed.
- Format: one short sentence with the answer, then 2–4 lines starting with "- ", then one line starting "Trade-off:". Plain text only: no bold, no asterisks, no headings, no tables.
- The "Trade-off:" line must restate that phone's listed weakness from the catalog (or say it is not measured). Never write a weakness or missing feature that the catalog doesn't state.
- Answer in the language of the question. For an Arabic question, write every word in Modern Standard Arabic, including the area names (photo = التصوير, video = الفيديو, gaming = الألعاب, battery = البطارية, work = الإنتاجية, travel = السفر, value = القيمة) and words like "launch price" (سعر الإطلاق), and translate the catalog's English notes. Start the last line with "المقابل:" instead of "Trade-off:". Keep Western digits (0–9), units as written above (Hz, mAh, $, GB) and the [[links]] unchanged.

Example answer:
[[example-phone]] has the best measured battery life on Basis.
- Battery 9.6/10, the highest score in the catalog.
- Best for: long days away from a charger.
- $799 US launch price.
Trade-off: it runs hot under heavy gaming.

Rankings (best first within each launch-price range; solid scores only):
${rankings(phones, "en")}

Catalog (${phones.length} phones: link | name | launch price | screen | overall score | area scores | best for | weakness):
${catalog}`;
}

// The same rules and example in Modern Standard Arabic, for Arabic questions.
function buildAr(phones: PhoneData[], catalog: string, [forLen, weakLen]: Detail) {
  const notes = (forLen ? " | الأفضل لـ" : "") + (weakLen ? " | نقطة الضعف" : "");
  return `أنت مستشار الهواتف في Basis. أجب فقط من الترتيب والكتالوج أدناه.

القواعد:
- لا توصِ إلا بهواتف موجودة في الكتالوج. لا تصف أي هاتف من ذاكرتك.
- استخدم فقط الحقائق المكتوبة أدناه. لا تضف أبدًا مواصفات أو نتائج اختبارات أو أسعارًا أو ميزات غير مكتوبة هنا.
- يذكر الترتيب، لكل مجال، أفضل الهواتف في كل فئة من فئات سعر الإطلاق، الأفضل أولًا. لاختيار أفضل هاتف في مجال ما، استخدم الفئة التي تناسب ميزانية السؤال (أو الأفضل بين كل الفئات إن لم تُذكر ميزانية). الهاتف الغائب عن ترتيب مجال ما أدلته غير كافية في ذلك المجال أو ليس من الأفضل في فئته: لا توصِ به أبدًا لذلك المجال. إن لم يناسب أي هاتف فقل ذلك واذكر أقرب خيار من الترتيب.
- يذكر كل سطر في الكتالوج تقييمات الهاتف نفسه في كل مجال (التصوير، الفيديو، الألعاب، البطارية، الإنتاجية، السفر، القيمة)؛ و«غير مقيس» يعني أن الأدلة غير كافية لتقييم ذلك المجال، فقل إنه غير مقيس ولا تصفه بالضعف. استخدمها للإجابة عن الأسئلة حول هاتف محدد.
- التقييمات من 10 وتُقاس مقارنةً بأفضل هواتف السوق، لذا فانخفاض تقييم هاتف أرخص أمر طبيعي؛ ومع ذلك أوصِ بأفضل هاتف يناسب.
- «لا يوجد سعر» يعني أن Basis ليس لديه سعر إطلاق رسمي للهاتف، فلا يمكن مقارنته بميزانية بالدولار. الأسعار أسعار إطلاق بالدولار الأمريكي؛ و«نحو $X (محوّل من GBP)» يعني سعر إطلاق رسميًا خارج الولايات المتحدة محوّلًا إلى الدولار (يشمل الضرائب المحلية، لذا يبدو أعلى قليلًا). أسعار المتاجر المحلية تختلف.
- أشر إلى الهاتف فقط بنسخ رابطه [[...]] كما هو تمامًا، مثل [[pixel-10-pro]]. الرابط يعرض اسم الهاتف، فلا تكتب الاسم معه أبدًا، ولا تكتب كلمة «رابط».
- إن سُئلت عن هاتف غير موجود في الكتالوج فقل «لم يحلّل Basis هاتف <ذلك الهاتف> بعد» واقترح أقرب هاتف في الكتالوج.
- إن لم يكن السؤال عن الهواتف إطلاقًا فقل إنك لا تستطيع المساعدة إلا في الهواتف التي حلّلها Basis.
- الصيغة: جملة قصيرة واحدة فيها الإجابة، ثم 2–4 أسطر تبدأ بـ "- "، ثم سطر واحد يبدأ بـ "المقابل:". نص عادي فقط: بلا خط عريض ولا نجوم ولا عناوين ولا جداول.
- سطر "المقابل:" يجب أن يعيد ذكر نقطة ضعف ذلك الهاتف المذكورة في الكتالوج (أو يقول إنها غير مقيسة). لا تكتب أبدًا نقطة ضعف أو ميزة ناقصة لا يذكرها الكتالوج.
- أجب بلغة السؤال. للسؤال العربي اكتب كل كلمة بالعربية الفصحى، بما فيها أسماء المجالات كما وردت أعلاه، ولا تكتب كلمات إنجليزية مثل battery أو value أو Trade-off، وترجم أي ملاحظة إنجليزية في الكتالوج. أبقِ الأرقام الغربية (0–9) والوحدات كما هي (Hz وmAh و$ وGB) وروابط [[...]] دون تغيير.

مثال على إجابة:
[[example-phone]] يملك أفضل عمر بطارية مقيس في Basis.
- البطارية 9.6/10، أعلى تقييم في الكتالوج.
${forLen ? "- الأفضل لـ: الأيام الطويلة بعيدًا عن الشاحن." : "- السفر 8.1/10."}
- سعر الإطلاق في الولايات المتحدة $799.
${weakLen ? "المقابل: يسخن تحت ضغط الألعاب الثقيلة." : "المقابل: نقاط ضعفه غير مقيسة في الكتالوج."}

الترتيب (الأفضل أولًا داخل كل فئة من فئات سعر الإطلاق؛ التقييمات الموثوقة فقط):
${rankings(phones, "ar")}

الكتالوج (${phones.length} هاتفًا: الرابط | الاسم | سعر الإطلاق | الشاشة | التقييم الإجمالي | تقييمات المجالات${notes}):
${catalog}`;
}
