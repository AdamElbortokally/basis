// "Describe what you need" — turns a plain-language request into matcher
// priorities and filters. Rule-based on purpose:
//   - it runs in the browser, instantly, for free, with no server to fail;
//   - every decision is shown to the visitor ("you said 'dies by 3pm' → Battery");
//   - the same sentence always gives the same answer.
// It understands uses ("I game"), problems ("my battery dies by 3pm"), who the phone
// is for ("for my mom"), size/weight wishes, brands, and budgets in USD, EGP or SAR.
// The output only sets the matcher's inputs; ranking still uses the published formula.

import { withoutMarks } from "./bidi.ts";
import { msg, t, type Locale } from "./i18n.ts";
import type { MatchFilters, Selection } from "./matcher.ts";
import { rateFor } from "./prices.ts";
import type { PriorityId } from "./types.ts";

/**
 * The currencies a budget can be typed in. The rate is never written here: it is the dated one in data/fx.ts
 * (lib/prices.ts rateFor), the same rate the header country picker converts with.
 */
export const BUDGET_CURRENCIES = { EGP: "Egyptian pounds", SAR: "Saudi riyals", AED: "UAE dirhams" } as const;
type Currency = "USD" | keyof typeof BUDGET_CURRENCIES;

export interface Understood {
  selection: Selection;
  filters: MatchFilters;
  /** The visitor's own words that set each priority — used to explain results back to them. */
  triggers: Partial<Record<PriorityId, string>>;
  /** Human-readable trace of what was understood and why. */
  notes: { kind: "priority" | "filter" | "info"; text: string; tag?: string }[];
  /** Follow-up questions worth asking, most useful first. */
  ask: ("use" | "budget")[];
  /** True when nothing usable was recognised. */
  empty: boolean;
}

/** Words and phrases that point to each priority. Matched on word boundaries, case-insensitive. */
const KEYWORDS: Record<PriorityId, string[]> = {
  photography: [
    "photo", "photos", "photography", "photographer", "picture", "pictures", "pics", "camera", "cameras", "selfie", "selfies",
    "zoom", "portrait", "portraits", "night shots", "night photos", "low light", "instagram", "landscape", "landscapes",
    "concert", "concerts", "my kids", "my baby", "pets", "my dog", "my cat", "food pics", "تصوير", "صور", "صورة", "كاميرا", "كاميرة",
    "سيلفي", "زووم", "تقريب", "بورتريه", "تصوير ليلي", "انستجرام", "إنستجرام", "ولادي", "أولادي", "اولادي", "عيالي", "أطفالي", "اطفالي",
  ],
  video: [
    "video", "videos", "vlog", "vlogging", "vlogger", "filming", "film", "youtube", "youtuber", "tiktok", "reels", "content creator",
    "content creation", "influencer", "record", "recording", "cinematic", "slow motion", "stabilisation", "stabilization", "فيديو",
    "فيديوهات", "فلوج", "فلوجات", "يوتيوب", "تيك توك", "تيكتوك", "ريلز", "صانع محتوى", "صناعة محتوى", "مونتاج", "سلو موشن",
  ],
  gaming: [
    "game", "games", "gaming", "gamer", "play games", "playing games", "pubg", "fortnite", "genshin", "call of duty", "cod", "free fire",
    "fps", "esports", "emulator", "emulators", "fifa", "ea fc", "ألعاب", "العاب", "جيمنج", "ببجي", "لعب", "بلعب", "فورتنايت",
    "فري فاير", "كول اوف ديوتي", "فيفا", "جيمر",
  ],
  battery: [
    "battery", "batteries", "battery life", "all day", "all-day", "two days", "2 days", "lasts long", "last long", "long lasting",
    "endurance", "charging", "charge", "charger", "fast charging", "بطارية", "بطاريه", "شحن", "شاحن", "طول اليوم", "يومين",
    "شحن سريع",
  ],
  productivity: [
    "work", "working", "productivity", "office", "email", "emails", "documents", "docs", "spreadsheets", "excel", "multitask",
    "multitasking", "business", "school", "university", "college", "study", "studying", "student", "notes", "meetings",
    "updates", "long term", "long-term", "for years", "keep it for years", "last for years", "future proof", "future-proof",
    "storage", "شغل", "عمل", "دراسة", "دراسه", "جامعة", "جامعه", "طالب", "مذاكرة", "ايميل", "إيميل", "مستندات", "اكسل", "مدرسة",
    "تحديثات", "لسنين", "مساحة", "مساحه", "تخزين",
  ],
  travel: [
    "travel", "traveling", "travelling", "traveller", "traveler", "trip", "trips", "abroad", "esim", "e-sim", "dual sim",
    "two sims", "2 sims", "satellite", "hiking", "camping", "off grid", "off-grid", "roaming", "flights", "سفر", "بسافر", "أسافر",
    "رحلات", "شريحتين", "شريحة", "قمر صناعي", "تجوال",
  ],
  // Value is "more phone than its price usually buys", not "cheap" (see CHEAP and CHEAPEST).
  value: ["value", "price", "worth it", "bang for buck", "bang for the buck", "best value", "good price", "سعر", "يستاهل", "سعره كويس"],
};

/** "Cheap": keep the cheapest third of the phones Basis can price. A plain "budget" is not here: "my budget is 5000" is a number, not a wish. */
const CHEAP = [
  "cheap", "cheaper", "affordable", "inexpensive", "not too expensive", "low price", "low priced", "low-priced", "budget phone",
  "budget phones", "budget friendly", "budget-friendly", "on a budget", "tight budget", "low budget", "رخيص", "رخيصة", "اقتصادي",
  "اقتصادية", "مش غالي", "مش غالية",
];
/** "Cheapest": order by price, among phones that are not in the weakest quarter overall. */
const CHEAPEST = ["cheapest", "lowest price", "least expensive", "most affordable", "أرخص", "ارخص", "أقل سعر", "اقل سعر"];
/** "not cheap", "don't want a cheap one": the opposite wish. */
const NOT_CHEAP = /\b(?:not|no|never|don'?t want|dont want|avoid|nothing)\s+(?:a\s+|an\s+|too\s+)?(?:cheap|budget)/i;

/** "I work outdoors", "working on construction sites": a job description, not an office-work priority. */
const OUTDOOR_WORK = /\bwork(?:ing)?\s+(?:outdoors|outside|on\s+(?:a\s+|the\s+)?(?:building\s+|construction\s+)?sites?|in\s+(?:construction|the\s+field))\b/;

/** Problems people describe. A complaint is a strong signal, so these set "Most important". */
const PAINS: { id: PriorityId; phrases: string[] }[] = [
  {
    id: "battery",
    phrases: [
      "dies", "dying", "runs out", "run out", "charge twice", "charging all the time", "always charging", "constantly charging",
      "low battery", "power bank", "powerbank", "doesn't last", "doesnt last", "won't last", "bad battery", "battery drains",
      "drains fast", "يفصل", "بيفصل", "بتفصل", "البطارية بتخلص", "بتخلص", "بشحن كتير", "باور بانك", "البطارية ضعيفة", "بطاريته ضعيفة",
    ],
  },
  {
    id: "photography",
    phrases: [
      "blurry", "dark photos", "photos are dark", "pictures are dark", "grainy", "noisy photos", "can't zoom", "cant zoom",
      "bad camera", "camera is bad", "camera sucks", "photos look bad", "washed out", "الصور وحشة", "الكاميرا وحشة",
      "الصور ضلمة", "الصور مش واضحة", "مهزوزة",
    ],
  },
  { id: "gaming", phrases: ["lags in games", "frame drops", "fps drops", "overheats when gaming", "gets hot gaming", "stutters", "بيهنج في الألعاب", "بيسخن في الألعاب", "بيقطع في اللعب"] },
  {
    id: "productivity",
    phrases: [
      "laggy", "lag", "lags", "lagging", "slow", "freezes", "storage full", "out of storage", "no space", "runs out of space", "stopped getting updates", "no more updates",
      "بطيء", "بطئ", "بيهنج", "يهنج", "ميهنجش", "يعلق", "بيعلق", "تقيل في الاستخدام", "المساحة خلصت", "مفيش مساحة", "مبقاش بيجيله تحديثات",
    ],
  },
  { id: "travel", phrases: ["no signal abroad", "roaming is expensive", "need a local sim", "swap sims"] },
];

/**
 * Heat on its own says nothing about games: phones heat up charging, in the sun or filming. It is a gaming
 * complaint only when the request names a game it does not negate or play down ("I play PUBG and it overheats").
 */
const HEAT = ["overheat", "overheats", "overheating", "heats up", "gets hot", "بيسخن", "يسخن", "تسخن", "ميسخنش", "سخونة"];
/** Lag words that count for gaming across clauses when a game is named. */
const LAG = /^(lag|lags|lagging|يهنج|ميهنجش|يعلق|بيعلق)$/;

/** Explicit protection asks: a hard limit on the maker's IP rating. */
const WATER_HARD = [
  "waterproof", "water proof", "water resistant", "water-resistant", "water resistance", "dustproof", "dust proof", "dust resistant", "rainproof",
  "rugged", "ip67", "ip68", "ip69", "ضد المية", "ضد الميه", "ضد الماء", "مقاوم للماء", "مقاوم للمية", "مقاومة الماء", "مقاوم للمياه", "ضد الغبار",
  "ضد التراب", "مقاوم للغبار",
];
/** Places and weather: worth a hint, never an exclusion. */
const WATER_SOFT = ["pool", "beach", "rain", "swimming", "underwater", "dust", "sand", "المطر", "البحر", "التراب", "الغبار", "تحت الماء", "تحت المية", "سباحة"];

/** Who the phone is for → sensible starting priorities. Each is shown to the visitor and can be changed. */
const PERSONAS: { words: string[]; label: string; set: Partial<Record<PriorityId, number>>; size?: "big" | "compact" }[] = [
  { words: ["student", "students", "for school", "for uni", "for university", "طالب", "طالبة", "للجامعة", "للمدرسة"], label: "student", set: { productivity: 2, battery: 2, value: 2 } },
  { words: ["i'm a mom", "im a mom", "i'm a dad", "im a dad", "as a parent", "my kids", "my children", "my baby", "family photos", "family pictures", "ولادي", "أولادي", "اولادي", "أطفالي", "اطفالي", "عيالي"], label: "family photos", set: { photography: 2, battery: 2 } },
  {
    words: ["for my mom", "for my mum", "for my dad", "for my mother", "for my father", "grandma", "grandpa", "grandmother", "grandfather", "elderly", "older person", "senior", "my parents", "لأمي", "لامي", "لأبويا", "لابويا", "لوالدي", "لوالدتي", "لجدتي", "لجدي", "لماما", "لمامتي", "لبابا", "كبير في السن"],
    label: "someone older",
    set: { battery: 2, productivity: 1, value: 1 },
    size: "big",
  },
  { words: ["content creator", "influencer", "youtuber", "tiktoker", "vlogger", "creator", "صانع محتوى", "يوتيوبر", "بلوجر", "انفلونسر"], label: "content creator", set: { video: 3, photography: 2 } },
  { words: ["gamer", "competitive", "esports", "جيمر"], label: "gamer", set: { gaming: 3, battery: 1 } },
  { words: ["business", "executive", "manager", "work phone", "for work", "meetings", "للشغل", "رجل أعمال", "اجتماعات"], label: "work", set: { productivity: 3, battery: 2 } },
  { words: ["traveller", "traveler", "travel a lot", "digital nomad", "frequent flyer", "بسافر كتير", "كثير السفر", "أسافر كثيرا", "اسافر كثيرا"], label: "frequent traveller", set: { travel: 3, battery: 2 } },
  { words: ["photographer", "photography enthusiast", "مصور"], label: "photographer", set: { photography: 3 } },
  { words: ["kid", "child", "teenager", "teen", "for my son", "for my daughter", "first phone", "لابني", "لبنتي", "لابنتي", "أول موبايل", "اول موبايل", "مراهق"], label: "a young person's first phone", set: { value: 2, battery: 2 } },
];

const STRONG = [
  "most", "mostly", "mainly", "main", "really", "very", "a lot", "lots", "always", "every day", "everyday", "daily", "must",
  "need", "needs", "top priority", "priority", "important", "best", "serious", "heavy", "heavily", "love", "obsessed",
  "professional", "constantly", "all the time", "great", "amazing", "excellent", "جدا", "جداً", "أهم", "اهم", "مهم", "ممتاز", "ممتازة", "قوي", "قوية",
  "أساسي", "اساسي", "لازم", "أحسن", "احسن", "أفضل", "افضل", "دايما", "دايمًا", "كل يوم", "كتير", "أوي", "اوي", "بالذات", "كثيرا", "وايد",
];
const WEAK = [
  "sometimes", "occasionally", "occasional", "now and then", "now and again", "once in a while", "a bit", "a little", "bit of", "some", "casual", "casually", "light use", "light gaming", "nice to have",
  "not much", "rarely", "maybe", "bonus", "decent", "okay", "ok", "احيانا", "أحيانا", "أحيانًا", "شوية", "شويه", "مش كتير", "عادي",
];
/** "not that important": the person plays it down rather than ruling it out, so it weighs 1 (Nice to have), never 3. */
const HEDGED = ["not that important", "not very important", "not so important", "not too important", "not that big a deal", "not a big deal"];
/** A wish, not a must: enough for a priority word, never for a hard filter. */
const SOFT_WISH = ["would be nice", "nice to have", "not essential", "isn't essential", "not a must", "if possible", "bonus", "optional", "لو ينفع", "مش شرط", "مش ضروري", "ليس ضروريا"];
const NEGATIVE = [
  "don't care", "dont care", "do not care", "not important", "never", "no need", "don't need", "dont need", "don't play",
  "dont play", "not into", "not a gamer", "not interested", "doesn't matter", "doesnt matter", "مش مهم", "مش فارق", "مش فارقة",
  "مش بلعب", "مابلعبش", "مش مهتم", "لا يهمني", "مش محتاج", "ملوش لازمة", "no games", "no gaming", "without games", "not for games",
  "not for gaming", "مفيش ألعاب", "بدون ألعاب", "مش للألعاب",
  // Negations that follow the word ("camera isn't important to me", "waterproof is not needed").
  "isn't important", "isnt important", "is not important", "aren't important", "not needed", "isn't needed", "isnt needed",
  "not necessary", "isn't necessary", "unnecessary", "not bothered", "not a priority", "isn't a priority", "not a must",
  "مش ضروري", "مش ضرورية", "غير مهم", "غير مهمة", "مش مهمة", "مش مهمين", "ليست مهمة", "ليس مهما", "ليس مهم", "ليست مهم", "مو مهمة",
  "don't mind about", "dont mind about", "do not mind about", "don't really mind about", "غير ضروري", "مو مهم", "مو ضروري", "لا أحتاج", "لا احتاج", "ما احتاج", "ماحتاج",
];

const BRANDS: Record<string, string[]> = {
  apple: ["apple", "iphone", "ios", "ايفون", "آيفون", "أيفون", "ابل", "آبل", "أبل"],
  samsung: ["samsung", "galaxy", "سامسونج", "سامسونغ", "جالاكسي", "جلاكسي"],
  google: ["google", "pixel", "جوجل", "بكسل", "بيكسل"],
  oneplus: ["oneplus", "one plus", "ون بلس", "وان بلس"],
  xiaomi: ["xiaomi", "redmi", "poco", "شاومي", "شياومي", "ريدمي", "بوكو"],
  motorola: ["motorola", "moto", "موتورولا", "موتو"],
  nothing: ["nothing phone", "نثنج"],
  honor: ["honor", "هونر", "هونور"],
  oppo: ["oppo", "اوبو", "أوبو"],
  realme: ["realme", "ريلمي"],
  infinix: ["infinix", "انفينكس", "إنفينكس"],
  tecno: ["tecno", "تكنو", "تيكنو"],
  vivo: ["vivo", "فيفو"],
};
const BRAND_NAME: Record<string, string> = {
  apple: "Apple", samsung: "Samsung", google: "Google", oneplus: "OnePlus", xiaomi: "Xiaomi", motorola: "Motorola", nothing: "Nothing",
  honor: "Honor", oppo: "OPPO", realme: "realme", infinix: "Infinix", tecno: "Tecno", vivo: "vivo",
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** "similar to an iPhone", "something like a Pixel", "feels like the Galaxy": comparing, not choosing (Latin-script brand words only). */
const LOOK_ALIKE_WORDS = Object.values(BRANDS)
  .flat()
  .filter((w) => /^[a-z ]+$/.test(w))
  .map(esc)
  .join("|");
const LOOK_ALIKE = new RegExp(
  `\\b(?:similar to|just like|feels? like|works? like|looks? like|(?:something|anything|somethin|smth|stuff|a phone|phones|one) like)\\s+(?:an?\\s+|the\\s+)?(?:${LOOK_ALIKE_WORDS})s?\\b`,
  "g",
);
// Arabic words often carry joined prefixes: "و"/"ف" (and), "ب"/"ل"/"ك" (with/for/like) and "ال" (the),
// as in "وبالكاميرا" or "للتصوير", so those are allowed before a match.
const bare = (w: string) => w.replace(/[\u064B-\u065F\u0670\u0640]/g, "");
// Only for stems of 3+ letters: "جدا" (very) must never match "جدتي" (my grandmother).
const arabicWord = (w: string) => (/[ةا]$/.test(w) && w.length >= 4 && !w.includes(" ") ? `(?:${esc(w)}|${esc(w.slice(0, -1))}ت(?:ه|ها|ي|ك|نا|هم|كم))` : esc(w));
const wordRe = (w: string) => {
  const a = /[؀-ۿ]/.test(w);
  const k = a ? bare(w) : w;
  return new RegExp(`(^|[^\\p{L}\\p{N}])${a ? "(?:[وف])?(?:[بلك])?(?:ال|ل)?" + arabicWord(k) : esc(k)}(?=$|[^\\p{L}\\p{N}])`, "iu");
};

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "");

/** Split into clauses so "great camera but I don't care about games" treats each part separately. */
function clauses(text: string): string[] {
  return normalise(text)
    .split(/[.;!?\n،؛]+|,(?!\d{3})|\bbut\b|\balso\b|(?<!\bnow )\band\b(?! (?:then|again)\b)|\bplus\b|\bwhile\b|\bthough\b|(?<=^|\s)(?:لكن|بس|كمان|و)(?=\s|$)/u)
    .map((c) => c.trim())
    .filter(Boolean);
}

function findAny(clause: string, words: string[]): string | null {
  for (const w of [...words].sort((a, b) => b.length - a.length)) if (wordRe(w).test(clause)) return w;
  return null;
}

/** Units that follow a spec figure ("190g", "120 Hz", "5000mAh", "6.7 inch"), as opposed to money. */
const SPEC_UNIT = /^\s*(?:g|gr|gm|grams?|grammes?|kg|mah|mp|megapixels?|hz|gb|tb|mb|w|watts?|fps|nits?|mm|cm|inch(?:es)?|"|″|%|غرام|جرام|ميجا)(?![\p{L}\p{N}])/iu;

/** Finds a budget in USD, EGP, SAR or AED. Returns the original wording and the USD equivalent. */
export function parseBudget(input: string): { usd: number; amount: number; original: string; currency: Currency } | null {
  const t = normalise(input).replace(/(\d),(\d{3})/g, "$1$2");
  const cur = String.raw`(\$|usd|dollars?|دولار|egp|le|l\.e\.?|pounds?|gneh|genih|جنيه|ج\.?م|sar|riyals?|rials?|ريال|ر\.س|aed|dirhams?|درهم)`;
  const num = String.raw`(\d+(?:\.\d+)?)\s*(k|thousand|الف|ألف|آلاف|الاف)?`;
  const lead = String.raw`(?:under|below|less than|max(?:imum)?|up to|no more than|within|budget(?: of| is)?|around|about|<|تحت|أقل من|اقل من|في حدود|حدود|ميزانيتي|ميزانية|لحد|بحد أقصى|مش أكتر من|مش اكتر من)`;
  const m =
    t.match(new RegExp(String.raw`${lead}\s*${cur}?\s*${num}\s*${cur}?`)) ||
    t.match(new RegExp(String.raw`${cur}\s*${num}`)) ||
    t.match(new RegExp(String.raw`${num}\s*${cur}`));
  if (!m) return null;
  // Work out which groups hold the number, multiplier and currency for whichever pattern matched.
  const parts = m.slice(1).filter((x) => x !== undefined);
  const numIdx = parts.findIndex((x) => /^\d/.test(x));
  if (numIdx < 0) return null;
  let n = Number(parts[numIdx]);
  if (parts[numIdx + 1] && /^(k|thousand|الف|ألف|آلاف|الاف)$/.test(parts[numIdx + 1])) n *= 1000;
  const curWord = parts.find((x) => !/^\d/.test(x) && !/^(k|thousand|الف|ألف|آلاف|الاف)$/.test(x)) ?? "";
  // "under 190g", "around 120hz", "up to 108MP": a bare number followed by a spec unit is not a price.
  if (!curWord && SPEC_UNIT.test(t.slice((m.index ?? 0) + m[0].length))) return null;
  let currency: Currency = "USD";
  if (/egp|^le$|l\.e|pound|gneh|genih|جنيه|ج/.test(curWord)) currency = "EGP";
  else if (/sar|riyal|rial|ريال|ر\.س/.test(curWord)) currency = "SAR";
  else if (/aed|dirham|درهم/.test(curWord)) currency = "AED";
  else if (!curWord && n >= 6000) currency = "EGP"; // "under 25000" with no currency is almost certainly pounds
  const rate = currency === "USD" ? 1 : (rateFor(currency)?.perUSD ?? null);
  if (rate === null) return null;
  const usd = Math.round(n / rate);
  if (usd < 80 || usd > 5000) return null;
  return { usd, amount: n, original: m[0].trim(), currency };
}

/** Words that ask for AI features. Basis does not measure on-device AI, so these never become a priority; the answer says so. */
const AI_WORDS = ["ai", "artificial intelligence", "gemini", "galaxy ai", "apple intelligence", "chatgpt", "on-device ai", "ذكاء اصطناعي", "الذكاء الاصطناعي"];

const LABEL: Record<number, string> = { 1: "Nice to have", 2: "Important", 3: "Most important" };
export const PRIORITY_NAMES: Record<PriorityId, string> = {
  photography: "Photography", video: "Video", gaming: "Gaming", battery: "Battery", productivity: "Productivity",
  travel: "Travel", value: "Value",
};

/** Quotation marks around the visitor's words, in the page's language. */
const q = (locale: Locale, w: string) => (locale === "ar" ? `«${w}»` : `“${w}”`);

export function understand(input: string, locale: Locale = "en"): Understood {
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const text = withoutMarks(input).trim().slice(0, 500);
  const selection: Selection = {};
  const filters: MatchFilters = {};
  const triggers: Understood["triggers"] = {};
  const notes: Understood["notes"] = [];
  if (!text) return { selection, filters, triggers, notes, ask: ["use", "budget"], empty: true };
  const lower = normalise(text);

  const negated = new Set<PriorityId>();
  const budgetTyped = parseBudget(text) !== null;
  const why: Partial<Record<PriorityId, string>> = {};
  const raise = (id: PriorityId, weight: number, trigger: string, reason: string) => {
    if (negated.has(id) || (selection[id] ?? 0) >= weight) return;
    selection[id] = weight;
    triggers[id] = trigger;
    why[id] = `${reason} → ${T(PRIORITY_NAMES[id])}: ${T(LABEL[weight])}`;
  };

  // 1. Who it's for (sets a starting point; anything stated explicitly below can raise it).
  const personas: string[] = [];
  for (const p of PERSONAS) {
    const hit = findAny(lower, p.words);
    if (!hit) continue;
    personas.push(p.label);
    for (const [id, w] of Object.entries(p.set) as [PriorityId, number][]) raise(id, w, hit, `${q(locale, hit)} (${T(p.label)})`);
    if (p.size === "big" && filters.minDisplayIn === undefined && filters.maxDisplayIn === undefined) {
      filters.minDisplayIn = 6.5;
      notes.push({ kind: "filter", text: `${q(locale, hit)} → ${T("a bigger, easier-to-read screen (6.5″ or more)")}`, tag: "bigger" });
    }
  }

  // 2. Uses and problems, clause by clause so negations stay local.
  // Quote the visitor's own phrase back to them when it's short enough to read at a glance.
  const quote = (clause: string, hit: string) => {
    const c = clause.replace(/^(i|i'm|im|my|and|also|but|أنا|انا)\s+/, "").trim();
    return c.length <= 42 ? c : hit;
  };
  // A game the request really asks about: named in a clause that neither negates it nor plays it down.
  const gameNamed = clauses(text).some((c) => findAny(c, KEYWORDS.gaming) && !findAny(c, NEGATIVE) && !(findAny(c, WEAK) && !findAny(c, STRONG)));
  for (const clause of clauses(text)) {
    const neg = findAny(clause, NEGATIVE);
    const heat = findAny(clause, HEAT);
    if (heat && !neg && gameNamed) raise("gaming", 3, quote(clause, heat), q(locale, heat));
    for (const pain of PAINS) {
      const hit = findAny(clause, pain.phrases);
      // "slow" on its own is only a productivity complaint when no game is mentioned in the same clause.
      if (!hit || neg) continue;
      // Lag in a request that names a game ("I play PUBG, it must not lag") is a gaming complaint, even in another clause.
      if (pain.id === "productivity" && (findAny(clause, KEYWORDS.gaming) || (LAG.test(hit) && gameNamed))) raise("gaming", 3, quote(clause, hit), q(locale, hit));
      else raise(pain.id, 3, quote(clause, hit), `${q(locale, hit)} (${T("a problem you want fixed")})`);
    }
    for (const id of Object.keys(KEYWORDS) as PriorityId[]) {
      const hit = findAny(clause, KEYWORDS[id]);
      if (!hit) continue;
      // In Arabic "صور"/"تصوير" means shooting either photos or video ("بصور تيك توك" = I film TikToks),
      // so it only counts as photography when no video word shares the clause.
      if (id === "photography" && /^(صور|تصوير)$/.test(hit) && findAny(clause, KEYWORDS.video)) continue;
      if (id === "productivity" && /^(work|working)$/.test(hit) && OUTDOOR_WORK.test(clause)) continue;
      if (id === "value" && /^(price|سعر)$/.test(hit) && budgetTyped) continue;
      if (neg) {
        negated.add(id);
        delete selection[id];
        delete triggers[id];
        why[id] = T("{hit} with {neg} → {name} left off", { hit: q(locale, hit), neg: q(locale, neg), name: T(PRIORITY_NAMES[id]) });
        continue;
      }
      const strong = findAny(clause, STRONG);
      const weak = findAny(clause, WEAK);
      const hedged = findAny(clause, HEDGED);
      const weight = hedged || (weak && !strong) ? 1 : strong ? 3 : 2;
      raise(id, weight, quote(clause, hit), `${q(locale, hit)}${weight === 3 && strong ? ` + ${q(locale, strong)}` : weight === 1 ? ` + ${q(locale, (hedged ?? weak)!)}` : ""}`);
    }
  }
  const SPECS: { re: RegExp; id: PriorityId; weight: number; note: string }[] = [
    { re: /\b\d{4,5}\s*mah\b/, id: "battery", weight: 2, note: msg("battery capacity is part of Battery; measured endurance counts most") },
    { re: /\b(?:\d{2,3}\s*hz|refresh rate)\b/, id: "gaming", weight: 1, note: msg("screen refresh rate is part of the Gaming score") },
    { re: /\b\d{1,2}\s*gb\s*(?:of\s*)?ram\b|\bram\b/, id: "productivity", weight: 2, note: msg("memory is part of Productivity") },
  ];
  for (const sp of SPECS) {
    const m = lower.match(sp.re);
    if (!m || negated.has(sp.id)) continue;
    raise(sp.id, sp.weight, m[0].trim(), `${q(locale, m[0].trim())} (${T(sp.note)})`);
  }
  for (const id of Object.keys(why) as PriorityId[]) notes.push({ kind: negated.has(id) ? "info" : "priority", text: why[id]! });
  // AI is not a score: nobody can be ranked on it, so say so instead of leaving the visitor to wonder why it changed nothing.
  const aiHit = findAny(lower, AI_WORDS);
  if (aiHit) notes.push({ kind: "info", text: `${q(locale, aiHit)} → ${T("Basis doesn't measure on-device AI, so it isn't used to rank phones")}` });

  // 3. Size and weight. Trouble reading means a bigger screen, even though it mentions "small".
  const readability = findAny(lower, [
    "small text", "small font", "small letters", "can't read", "cant read", "can't see", "cant see", "poor eyesight", "bad eyesight", "reading glasses",
    "bigger text", "bigger font", "big text", "large text", "big font", "large font", "الخط صغير", "مش بشوف", "نظري ضعيف", "نظره ضعيف", "نظر ضعيف", "خط كبير",
  ]);
  if (readability) {
    filters.minDisplayIn = 6.7;
    const note = { kind: "filter" as const, text: `${q(locale, readability)} → ${T("a big, easy-to-read screen (6.7″ or more)")}`, tag: "bigger" };
    const i = notes.findIndex((n) => n.tag === "bigger");
    if (i < 0) notes.push(note);
    else notes[i] = note;
  }
  const compact = findAny(lower, [
    "small", "compact", "one hand", "one-hand", "one handed", "one-handed", "small hands", "fits in my pocket", "pocketable", "mini", "صغير", "صغيرة",
    "حجم صغير", "بإيد واحدة", "بايد واحدة", "بإيد واحده", "بايد واحده",
  ]);
  const big = findAny(lower, ["big screen", "bigger screen", "large screen", "large display", "big display", "huge screen", "plus size", "شاشة كبيرة", "شاشه كبيره", "شاشة كبيره"]);
  if (compact && !readability && !/small budget|ميزانية صغيرة|ميزانيه صغيره/.test(lower)) {
    delete filters.minDisplayIn;
    filters.maxDisplayIn = 6.4;
    notes.push({ kind: "filter", text: `${q(locale, compact)} → ${T("screens up to 6.4″")}` });
  } else if (big && !readability) {
    filters.minDisplayIn = 6.7;
    const note = { kind: "filter" as const, text: `${q(locale, big)} → ${T("screens 6.7″ or bigger")}`, tag: "bigger" };
    const i = notes.findIndex((n) => n.tag === "bigger");
    if (i < 0) notes.push(note);
    else notes[i] = note;
  }
  const light = findAny(lower, ["light", "lightweight", "not heavy", "too heavy", "heavy phones", "خفيف", "خفيفة", "مش تقيل"]);
  // An explicit weight ("under 190g", "lighter than 200 grams") is the limit itself.
  const grams = lower.match(/(?:under|below|less than|max(?:imum)?|up to|no more than|not more than|lighter than|within)\s*(\d{3})\s*(?:g|grams?)(?![\p{L}\p{N}])/u);
  if (grams && Number(grams[1]) >= 120 && Number(grams[1]) <= 400) {
    filters.maxWeightG = Number(grams[1]);
    notes.push({ kind: "filter", text: `${q(locale, grams[0].trim())} → ${T("{w} g or lighter", { w: grams[1] })}` });
  } else if (light && !/light use|low light|light gaming|استخدام خفيف|ألعاب خفيفة|العاب خفيفة/.test(lower)) {
    filters.maxWeightG = 195;
    notes.push({ kind: "filter", text: `${q(locale, light)} → ${T("195 g or lighter")}` });
  }

  // Water and dust: a hard limit on the maker's IP rating, IP67 or better.
  // Only words that ask for protection set it; places and weather ("pool", "beach", "rain") only get a hint, and a
  // negated clause ("I don't need waterproof") sets nothing.
  let water: string | null = null;
  let waterHint: string | null = null;
  let waterWish: string | null = null;
  for (const clause of clauses(text)) {
    if (findAny(clause, NEGATIVE)) continue;
    const wish = findAny(clause, SOFT_WISH) || findAny(clause, HEDGED);
    if (wish && findAny(clause, WATER_HARD)) {
      waterWish ??= findAny(clause, WATER_HARD);
      continue;
    }
    water ??= findAny(clause, WATER_HARD);
    waterHint ??= findAny(clause, WATER_SOFT);
  }
  if (water) {
    filters.waterproof = true;
    notes.push({ kind: "filter", text: `${q(locale, water)} → ${T("only phones the maker rates IP67 or better: dust-tight and rated to survive a dunk in water")}` });
  } else if (waterWish)
    notes.push({ kind: "info", text: `${q(locale, waterWish)} → ${T("a wish, not a must: not used as a filter (say it is a must to keep only phones rated IP67 or better)")}` });
  else if (waterHint)
    notes.push({ kind: "info", text: `${q(locale, waterHint)} → ${T("not a filter: if water matters, say “waterproof” and Basis keeps only phones rated IP67 or better")}` });

  // "Best money can buy" means price is no object.
  const noLimit =
    /no limit|no budget|money is no object|any price|money can buy|price doesn'?t matter|regardless of price|flagship|مش فارق السعر|السعر مش فارق|مفيش ميزانية|بدون ميزانية|أي سعر|اي سعر|مهما كان السعر|فلاجشيب|فلاجشب|بلا حدود/.test(lower);
  if (noLimit && !budgetTyped) {
    delete selection.value;
    delete triggers.value;
    delete why.value;
    const i = notes.findIndex((n) => n.text.includes(`→ ${T(PRIORITY_NAMES.value)}:`));
    if (i >= 0) notes.splice(i, 1);
    notes.push({ kind: "info", text: T("Price is no object → ranked on capability only") });
  }

  // 4. Budget.
  const budget = parseBudget(text);
  if (budget) {
    filters.maxPriceUSD = budget.usd;
    if (budget.currency === "EGP" || budget.currency === "SAR") filters.budgetLocal = { amount: budget.amount, currency: budget.currency };
    const fx = budget.currency === "USD" ? null : rateFor(budget.currency);
    notes.push({
      kind: "filter",
      text:
        budget.currency === "USD" || !fx
          ? `${q(locale, budget.original)} → ${T("up to ${usd}: the US launch price; for a phone with no US launch, its official launch price elsewhere or its official-store price, converted", { usd: budget.usd })}`
          : budget.currency === "AED"
            ? // Basis reads store prices only in Egypt and Saudi Arabia, so a dirham budget is only ever a converted dollar figure.
              `${q(locale, budget.original)} → ${T("about ${usd} ({currency} at {rate}/$, {asOf}), compared with US launch prices: Basis tracks no store prices in {currency}.", {
                usd: budget.usd,
                currency: T(BUDGET_CURRENCIES[budget.currency]),
                rate: String(Math.round(fx.perUSD * 100) / 100),
                asOf: fx.asOf,
              })}`
            : `${q(locale, budget.original)} → ${T(
                "about ${usd} ({currency} at {rate}/$, {asOf}). Where Basis tracks the official store price in that currency, the budget is checked against it; local shop prices are usually higher than US launch prices.",
                { usd: budget.usd, currency: T(BUDGET_CURRENCIES[budget.currency]), rate: String(Math.round(fx.perUSD * 100) / 100), asOf: fx.asOf },
              )}`,
    });
  }

  // 4b. "Cheapest" and "cheap" are about price itself, so they are filters/ordering, never one weight among five priorities.
  const cheapestHit = NOT_CHEAP.test(lower) ? null : findAny(lower, CHEAPEST);
  const cheapHit = cheapestHit || NOT_CHEAP.test(lower) ? null : findAny(lower, CHEAP);
  if (cheapestHit) {
    filters.cheapest = true;
    delete selection.value;
    delete triggers.value;
    delete why.value;
    const i = notes.findIndex((n) => n.text.includes(`→ ${T(PRIORITY_NAMES.value)}:`));
    if (i >= 0) notes.splice(i, 1);
    notes.push({ kind: "filter", text: `${q(locale, cheapestHit)} → ${T("ordered by price among phones that are not in the weakest quarter overall")}` });
  } else if (cheapHit) {
    filters.cheap = true;
    notes.push({ kind: "filter", text: `${q(locale, cheapHit)} → ${T("only the cheapest third of the phones Basis can price")}` });
  }

  // 5. Brands: hard filters only when clearly asked; ecosystem hints are just noted.
  const only: string[] = [];
  const not: string[] = [];
  // Accessories and computers say something about the person's ecosystem, not the phone they want.
  const brandText = lower
    .replace(/\b(apple watch|apple tv|airpods?|macbook|imac|mac|ipad|galaxy (?:watch|buds|tab)|pixel (?:watch|buds))\b/g, " ")
    // "iPhone-like", "similar to an iPhone": a look-alike wish, not "only iPhones" (a Latin-script brand word only).
    .replace(new RegExp(`\\b(?:${Object.values(BRANDS).flat().filter((w) => /^[a-z ]+$/.test(w)).map(esc).join("|")})-like\\b`, "g"), " ")
    .replace(LOOK_ALIKE, " ");
  // "something like a Pixel" is a look-alike wish (the person may well own one), never "only Pixels". "I'd like a Pixel" still is a brand ask.
  const lookAlike = lower.match(LOOK_ALIKE);
  if (lookAlike) notes.push({ kind: "info", text: `${q(locale, lookAlike[0].trim())} → ${T("a look-alike wish, not a brand filter: every brand stays in")}` });
  // "no Samsung or Xiaomi": a negation carries through a list made only of brand names.
  const anyBrand = Object.values(BRANDS).flat().map(esc).join("|");
  const listedBefore = `(?:(?:${anyBrand})s?\\s*(?:,|\\bor\\b|\\band\\b|\\bnor\\b)\\s*(?:an?\\s+|the\\s+)?)*`;
  // Arabic equivalents: "مش عايز سامسونج", "من غير آيفون", "جاي من آيفون", "معايا سامسونج".
  const AR_NOT = String.raw`(?:مش عايز|مش عاوز|مش عايزة|مش عاوزة|من غير|بدون|ماعدا|غير|مش)\s+(?:ال)?`;
  const AR_FROM = String.raw`(?:جاي من|جاية من|هغير من|بغير من|عايز أغير من|عايز اغير من|بدل|سايب)\s+(?:ال)?`;
  const AR_OWN = String.raw`(?:معايا|عندي|موبايلي|تليفوني)\s+(?:ال)?`;
  for (const [brand, words] of Object.entries(BRANDS)) {
    for (const w of words) {
      if (!wordRe(w).test(brandText) && !new RegExp(`\\b${esc(w)}s\\b`).test(brandText)) continue;
      if (new RegExp(`${AR_NOT}${esc(w)}`, "u").test(brandText)) {
        if (!not.includes(brand)) not.push(brand);
        continue;
      }
      if (new RegExp(`${AR_FROM}${esc(w)}|${AR_OWN}${esc(w)}`, "u").test(brandText)) continue;
      if (new RegExp(`(?:no|not|avoid|without|hate|except|anything but|don't want(?: an?)?|dont want(?: an?)?|not an?|other than|instead of)\\s+(?:an?\\s+|the\\s+)?${listedBefore}${esc(w)}s?\\b`, "i").test(brandText)) {
        if (!not.includes(brand)) not.push(brand);
      } else if (
        !new RegExp(`(?:switch|switching|move|moving|coming|change|changing|upgrade|upgrading)\\s+(?:away\\s+)?from\\s+(?:an?\\s+|my\\s+)?${esc(w)}`, "i").test(brandText) &&
        !new RegExp(`(?:i have|i've got|i own|my current|currently (?:on|using)|my old|my)\\s+(?:an?\\s+)?${esc(w)}`, "i").test(brandText)
      ) {
        if (!only.includes(brand)) only.push(brand);
      }
    }
  }
  const leaving = Object.entries(BRANDS).find(([, words]) =>
    words.some(
      (w) =>
        new RegExp(`(?:switch|switching|move|moving|change|changing)\\s+(?:away\\s+)?from\\s+(?:an?\\s+|my\\s+)?${esc(w)}`, "i").test(lower) ||
        new RegExp(`${AR_FROM}${esc(w)}`, "u").test(lower),
    ),
  );
  let brandNoted = false;
  if (leaving && !only.length) {
    not.push(leaving[0]);
    notes.push({ kind: "filter", text: T("Switching away from {brand} → {brand} left out", { brand: BRAND_NAME[leaving[0]] }) });
    brandNoted = true;
  }
  const noAndroid = /\b(no|not|avoid|without|hate)\s+android\b|(?:مش عايز|من غير|بدون)\s+(?:ال)?[أا]ندرويد/iu.test(lower);
  if (/\bandroid\b|أندرويد|اندرويد/iu.test(lower) && !noAndroid && !only.includes("apple")) {
    if (!not.includes("apple")) not.push("apple");
    notes.push({ kind: "filter", text: `${q(locale, locale === "ar" ? "أندرويد" : "Android")} → ${T("iPhones left out")}` });
    brandNoted = true;
  }
  if (noAndroid && !only.includes("apple")) only.push("apple");
  const or = T(" or ");
  if (only.length) {
    filters.brands = only.filter((b) => !not.includes(b));
    notes.push({ kind: "filter", text: T("Brand → only {brands}", { brands: filters.brands.map((b) => BRAND_NAME[b]).join(or) }) });
  }
  const ex = not.filter((b) => !only.includes(b));
  if (ex.length) {
    filters.excludeBrands = ex;
    if (!brandNoted) notes.push({ kind: "filter", text: T("Brand → leave out {brands}", { brands: ex.map((b) => BRAND_NAME[b]).join(locale === "ar" ? "، " : ", ") }) });
  }
  if (/\b(mac|macbook|apple watch|airpods|ipad)\b|ماك ?بوك|ايربودز|إيربودز|آيباد|ايباد|ساعة ابل|ساعة آبل/u.test(lower) && !ex.includes("apple"))
    notes.push({ kind: "info", text: T("You mentioned Apple devices — iPhones work best with those, so keep that in mind when comparing.") });
  if (/\b(galaxy watch|galaxy buds|galaxy tab)\b|جالاكسي (?:واتش|بادز|تاب)/u.test(lower) && !ex.includes("samsung"))
    notes.push({ kind: "info", text: T("You mentioned Samsung devices — Galaxy phones pair most smoothly with those.") });

  // No specific use named, but they did tell us something (budget, size, brand, "best phone"…):
  // rank the best all-rounder within those limits, rather than ranking on price alone.
  const ALL: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity"];
  const namedUse = ALL.some((id) => selection[id]) || !!selection.travel;
  const allRounderWords =
    /all[- ]?rounder|overall|best phone|good phone|best smartphone|a bit of everything|everything|balanced|best (?:iphone|samsung|galaxy|pixel|android)|أحسن موبايل|احسن موبايل|أفضل موبايل|افضل موبايل|أفضل هاتف|افضل هاتف|موبايل كويس|كويس في كل حاجة|متكامل|شامل/u.test(
      lower,
    );
  const toldUsSomething =
    allRounderWords || noLimit || !!selection.value || !!filters.maxPriceUSD || !!filters.cheap || !!filters.cheapest || filters.maxDisplayIn !== undefined || filters.minDisplayIn !== undefined ||
    filters.maxWeightG !== undefined || !!filters.waterproof || only.length > 0 || not.length > 0;
  let allRounder = false;
  if (!namedUse && toldUsSomething) {
    allRounder = true;
    for (const id of ALL) if (!negated.has(id)) selection[id] = 2;
    notes.push({ kind: "priority", text: T("No single use named → the best all-rounder: photos, video, gaming, battery and productivity weighted equally") });
  }

  const hasPriority = Object.keys(selection).length > 0;
  const ask: Understood["ask"] = [];
  if (!hasPriority || allRounder) ask.push("use");
  if (!filters.maxPriceUSD && !filters.cheap && !filters.cheapest && !noLimit) ask.push("budget");

  const empty = !hasPriority && !filters.maxPriceUSD && !filters.cheap && !filters.cheapest && !filters.brands?.length && !filters.excludeBrands?.length && filters.maxDisplayIn === undefined && filters.minDisplayIn === undefined && !filters.waterproof;
  return { selection, filters, triggers, notes, ask, empty };
}

export const EXAMPLES_AR = [
  "البطارية بتخلص قبل العصر",
  "أحسن كاميرا تحت 30 ألف جنيه",
  "موبايل صغير لأمي",
  "ألعاب، أندرويد، تحت 600 دولار",
  "جاي من آيفون وبصور تيك توك كتير",
];

export const EXAMPLES = [
  "My battery dies by 3pm",
  "Best camera under 30,000 EGP",
  "Compact phone for my mom",
  "Gaming, Android, under $600",
  "Switching from iPhone, I film a lot of TikToks",
];
