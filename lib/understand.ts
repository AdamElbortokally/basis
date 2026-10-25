// "Describe what you need" — turns a plain-language request into matcher
// priorities and filters. Rule-based on purpose:
//   - it runs in the browser, instantly, for free, with no server to fail;
//   - every decision is shown to the visitor ("you said 'dies by 3pm' → Battery");
//   - the same sentence always gives the same answer.
// It understands uses ("I game"), problems ("my battery dies by 3pm"), who the phone
// is for ("for my mom"), size/weight wishes, brands, and budgets in USD, EGP or SAR.
// The output only sets the matcher's inputs; ranking still uses the published formula.

import type { MatchFilters, Selection } from "./matcher.ts";
import type { PriorityId } from "./types.ts";

/** Approximate rates used only to compare a local-currency budget with US launch prices. */
export const FX = {
  EGP: { perUSD: 55.25, label: "Egyptian pounds", asOf: "October 2026" },
  SAR: { perUSD: 3.75, label: "Saudi riyals", asOf: "fixed peg" },
  AED: { perUSD: 3.6725, label: "UAE dirhams", asOf: "fixed peg" },
} as const;
type Currency = "USD" | keyof typeof FX;

export interface Understood {
  selection: Selection;
  filters: MatchFilters;
  /** The visitor's own words that set each priority — used to explain results back to them. */
  triggers: Partial<Record<PriorityId, string>>;
  /** Human-readable trace of what was understood and why. */
  notes: { kind: "priority" | "filter" | "info"; text: string }[];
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
    "concert", "concerts", "my kids", "my baby", "pets", "my dog", "my cat", "food pics", "تصوير", "صور", "كاميرا",
  ],
  video: [
    "video", "videos", "vlog", "vlogging", "vlogger", "filming", "film", "youtube", "youtuber", "tiktok", "reels", "content creator",
    "content creation", "influencer", "record", "recording", "cinematic", "slow motion", "stabilisation", "stabilization", "فيديو",
  ],
  gaming: [
    "game", "games", "gaming", "gamer", "play games", "playing games", "pubg", "fortnite", "genshin", "call of duty", "cod", "free fire",
    "fps", "esports", "emulator", "emulators", "fifa", "ea fc", "ألعاب", "العاب", "جيمنج", "ببجي",
  ],
  battery: [
    "battery", "batteries", "battery life", "all day", "all-day", "two days", "2 days", "lasts long", "last long", "long lasting",
    "endurance", "charging", "charge", "charger", "fast charging", "بطارية", "شحن",
  ],
  productivity: [
    "work", "working", "productivity", "office", "email", "emails", "documents", "docs", "spreadsheets", "excel", "multitask",
    "multitasking", "business", "school", "university", "college", "study", "studying", "student", "notes", "meetings",
    "updates", "long term", "long-term", "for years", "keep it for years", "last for years", "future proof", "future-proof",
    "storage", "شغل", "دراسة", "جامعة", "طالب",
  ],
  travel: [
    "travel", "traveling", "travelling", "traveller", "traveler", "trip", "trips", "abroad", "esim", "e-sim", "dual sim",
    "two sims", "2 sims", "satellite", "hiking", "camping", "off grid", "off-grid", "roaming", "flights", "سفر",
  ],
  ai: ["ai", "artificial intelligence", "gemini", "galaxy ai", "apple intelligence", "chatgpt", "on-device ai", "ذكاء اصطناعي"],
  value: [
    "value", "cheap", "cheaper", "cheapest", "budget", "affordable", "price", "worth it", "bang for buck",
    "bang for the buck", "not too expensive", "inexpensive", "best value", "good price", "سعر", "رخيص",
  ],
};

/** Problems people describe. A complaint is a strong signal, so these set "Most important". */
const PAINS: { id: PriorityId; phrases: string[] }[] = [
  {
    id: "battery",
    phrases: [
      "dies", "dying", "runs out", "run out", "charge twice", "charging all the time", "always charging", "constantly charging",
      "low battery", "power bank", "powerbank", "doesn't last", "doesnt last", "won't last", "bad battery", "battery drains",
      "drains fast", "يفصل", "البطارية بتخلص",
    ],
  },
  {
    id: "photography",
    phrases: [
      "blurry", "dark photos", "photos are dark", "pictures are dark", "grainy", "noisy photos", "can't zoom", "cant zoom",
      "bad camera", "camera is bad", "camera sucks", "photos look bad", "washed out",
    ],
  },
  { id: "gaming", phrases: ["lags in games", "frame drops", "fps drops", "overheats when gaming", "gets hot gaming", "stutters"] },
  {
    id: "productivity",
    phrases: ["laggy", "slow", "freezes", "storage full", "out of storage", "no space", "runs out of space", "stopped getting updates", "no more updates"],
  },
  { id: "travel", phrases: ["no signal abroad", "roaming is expensive", "need a local sim", "swap sims"] },
];

/** Who the phone is for → sensible starting priorities. Each is shown to the visitor and can be changed. */
const PERSONAS: { words: string[]; label: string; set: Partial<Record<PriorityId, number>>; size?: "big" | "compact" }[] = [
  { words: ["student", "students", "for school", "for uni", "for university", "طالب"], label: "student", set: { productivity: 2, battery: 2, value: 2 } },
  { words: ["i'm a mom", "im a mom", "i'm a dad", "im a dad", "as a parent", "my kids", "my children", "my baby", "family photos", "family pictures"], label: "family photos", set: { photography: 2, battery: 2 } },
  {
    words: ["for my mom", "for my mum", "for my dad", "for my mother", "for my father", "grandma", "grandpa", "grandmother", "grandfather", "elderly", "older person", "senior", "my parents", "لأمي", "لأبويا", "لوالدي"],
    label: "someone older",
    set: { battery: 2, productivity: 1, value: 1 },
    size: "big",
  },
  { words: ["content creator", "influencer", "youtuber", "tiktoker", "vlogger", "creator"], label: "content creator", set: { video: 3, photography: 2 } },
  { words: ["gamer", "competitive", "esports"], label: "gamer", set: { gaming: 3, battery: 1 } },
  { words: ["business", "executive", "manager", "work phone", "for work", "meetings"], label: "work", set: { productivity: 3, battery: 2 } },
  { words: ["traveller", "traveler", "travel a lot", "digital nomad", "frequent flyer"], label: "frequent traveller", set: { travel: 3, battery: 2 } },
  { words: ["photographer", "photography enthusiast"], label: "photographer", set: { photography: 3 } },
  { words: ["kid", "child", "teenager", "teen", "for my son", "for my daughter", "first phone", "لابني", "لبنتي"], label: "a young person's first phone", set: { value: 2, battery: 2 } },
];

const STRONG = [
  "most", "mostly", "mainly", "main", "really", "very", "a lot", "lots", "always", "every day", "everyday", "daily", "must",
  "need", "needs", "top priority", "priority", "important", "best", "serious", "heavy", "heavily", "love", "obsessed",
  "professional", "constantly", "all the time", "great", "amazing", "excellent", "جدا", "أهم", "مهم", "ممتاز", "ممتازة", "قوي", "قوية",
];
const WEAK = [
  "sometimes", "occasionally", "a bit", "a little", "bit of", "some", "casual", "casually", "light use", "light gaming", "nice to have",
  "not much", "rarely", "maybe", "bonus", "decent", "okay", "ok", "احيانا", "أحيانا",
];
const NEGATIVE = [
  "don't care", "dont care", "do not care", "not important", "never", "no need", "don't need", "dont need", "don't play",
  "dont play", "not into", "not a gamer", "not interested", "doesn't matter", "doesnt matter", "مش مهم",
];

const BRANDS: Record<string, string[]> = {
  apple: ["apple", "iphone", "ios"],
  samsung: ["samsung", "galaxy"],
  google: ["google", "pixel"],
  oneplus: ["oneplus", "one plus"],
  xiaomi: ["xiaomi", "redmi", "poco"],
  motorola: ["motorola", "moto"],
  nothing: ["nothing phone"],
  honor: ["honor"],
  oppo: ["oppo"],
  realme: ["realme"],
  infinix: ["infinix"],
  tecno: ["tecno"],
  vivo: ["vivo"],
};
const BRAND_NAME: Record<string, string> = {
  apple: "Apple", samsung: "Samsung", google: "Google", oneplus: "OnePlus", xiaomi: "Xiaomi", motorola: "Motorola", nothing: "Nothing",
  honor: "Honor", oppo: "OPPO", realme: "realme", infinix: "Infinix", tecno: "Tecno", vivo: "vivo",
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Arabic words often carry a joined "و" (and) or "ال" (the) prefix, so those are allowed before a match.
const wordRe = (w: string) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${/[؀-ۿ]/.test(w) ? "(?:و|ال|وال)?" : ""}${esc(w)}(?=$|[^\\p{L}\\p{N}])`, "iu");

const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

/** Split into clauses so "great camera but I don't care about games" treats each part separately. */
function clauses(text: string): string[] {
  return normalise(text)
    .split(/[.;!?\n،]+|,(?!\d{3})|\bbut\b|\balso\b|\band\b|\bplus\b|\bwhile\b|\bthough\b|\bلكن\b|\bو\b/u)
    .map((c) => c.trim())
    .filter(Boolean);
}

function findAny(clause: string, words: string[]): string | null {
  for (const w of [...words].sort((a, b) => b.length - a.length)) if (wordRe(w).test(clause)) return w;
  return null;
}

/** Finds a budget in USD, EGP, SAR or AED. Returns the original wording and the USD equivalent. */
export function parseBudget(input: string): { usd: number; amount: number; original: string; currency: Currency } | null {
  const t = normalise(input).replace(/(\d),(\d{3})/g, "$1$2");
  const cur = String.raw`(\$|usd|dollars?|egp|le|l\.e\.?|pounds?|gneh|genih|جنيه|ج\.?م|sar|riyals?|rials?|ريال|aed|dirhams?|درهم)`;
  const num = String.raw`(\d+(?:\.\d+)?)\s*(k|thousand|الف|ألف)?`;
  const lead = String.raw`(?:under|below|less than|max(?:imum)?|up to|no more than|within|budget(?: of| is)?|around|about|<|تحت|أقل من|اقل من|حدود|ميزانية)`;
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
  if (parts[numIdx + 1] && /^(k|thousand|الف|ألف)$/.test(parts[numIdx + 1])) n *= 1000;
  const curWord = parts.find((x) => !/^\d/.test(x) && !/^(k|thousand|الف|ألف)$/.test(x)) ?? "";
  let currency: Currency = "USD";
  if (/egp|^le$|l\.e|pound|gneh|genih|جنيه|ج/.test(curWord)) currency = "EGP";
  else if (/sar|riyal|rial|ريال/.test(curWord)) currency = "SAR";
  else if (/aed|dirham|درهم/.test(curWord)) currency = "AED";
  else if (!curWord && n >= 6000) currency = "EGP"; // "under 25000" with no currency is almost certainly pounds
  const usd = currency === "USD" ? n : Math.round(n / FX[currency].perUSD);
  if (usd < 80 || usd > 5000) return null;
  return { usd, amount: n, original: m[0].trim(), currency };
}

const LABEL: Record<number, string> = { 1: "Nice to have", 2: "Important", 3: "Most important" };
export const PRIORITY_NAMES: Record<PriorityId, string> = {
  photography: "Photography", video: "Video", gaming: "Gaming", battery: "Battery", productivity: "Productivity",
  travel: "Travel", ai: "AI", value: "Value",
};

export function understand(input: string): Understood {
  const text = input.trim().slice(0, 500);
  const selection: Selection = {};
  const filters: MatchFilters = {};
  const triggers: Understood["triggers"] = {};
  const notes: Understood["notes"] = [];
  if (!text) return { selection, filters, triggers, notes, ask: ["use", "budget"], empty: true };
  const lower = normalise(text);

  const negated = new Set<PriorityId>();
  const why: Partial<Record<PriorityId, string>> = {};
  const raise = (id: PriorityId, weight: number, trigger: string, reason: string) => {
    if (negated.has(id) || (selection[id] ?? 0) >= weight) return;
    selection[id] = weight;
    triggers[id] = trigger;
    why[id] = `${reason} → ${PRIORITY_NAMES[id]}: ${LABEL[weight]}`;
  };

  // 1. Who it's for (sets a starting point; anything stated explicitly below can raise it).
  const personas: string[] = [];
  for (const p of PERSONAS) {
    const hit = findAny(lower, p.words);
    if (!hit) continue;
    personas.push(p.label);
    for (const [id, w] of Object.entries(p.set) as [PriorityId, number][]) raise(id, w, hit, `“${hit}” (${p.label})`);
    if (p.size === "big" && filters.minDisplayIn === undefined && filters.maxDisplayIn === undefined) {
      filters.minDisplayIn = 6.5;
      notes.push({ kind: "filter", text: `“${hit}” → a bigger, easier-to-read screen (6.5″ or more)` });
    }
  }

  // 2. Uses and problems, clause by clause so negations stay local.
  // Quote the visitor's own phrase back to them when it's short enough to read at a glance.
  const quote = (clause: string, hit: string) => {
    const c = clause.replace(/^(i|i'm|im|my|and|also|but)\s+/, "").trim();
    return c.length <= 42 ? c : hit;
  };
  for (const clause of clauses(text)) {
    const neg = findAny(clause, NEGATIVE);
    for (const pain of PAINS) {
      const hit = findAny(clause, pain.phrases);
      // "slow" on its own is only a productivity complaint when no game is mentioned in the same clause.
      if (!hit || neg) continue;
      if (pain.id === "productivity" && findAny(clause, KEYWORDS.gaming)) raise("gaming", 3, quote(clause, hit), `“${hit}”`);
      else raise(pain.id, 3, quote(clause, hit), `“${hit}” (a problem you want fixed)`);
    }
    for (const id of Object.keys(KEYWORDS) as PriorityId[]) {
      const hit = findAny(clause, KEYWORDS[id]);
      if (!hit) continue;
      if (neg) {
        negated.add(id);
        delete selection[id];
        delete triggers[id];
        why[id] = `“${hit}” with “${neg}” → ${PRIORITY_NAMES[id]} left off`;
        continue;
      }
      const strong = findAny(clause, STRONG);
      const weak = findAny(clause, WEAK);
      const weight = id === "value" && /cheapest|أرخص|ارخص/.test(clause) ? 3 : weak && !strong ? 1 : strong ? 3 : 2;
      raise(id, weight, quote(clause, hit), `“${hit}”${weight === 3 && strong ? ` + “${strong}”` : weight === 1 ? ` + “${weak}”` : ""}`);
    }
  }
  for (const id of Object.keys(why) as PriorityId[]) notes.push({ kind: negated.has(id) ? "info" : "priority", text: why[id]! });

  // 3. Size and weight. Trouble reading means a bigger screen, even though it mentions "small".
  const readability = findAny(lower, ["small text", "small font", "small letters", "can't read", "cant read", "can't see", "cant see", "poor eyesight", "bad eyesight", "reading glasses", "bigger text", "bigger font"]);
  if (readability) {
    filters.minDisplayIn = 6.7;
    if (!notes.some((n) => n.text.includes("bigger, easier-to-read"))) notes.push({ kind: "filter", text: `“${readability}” → a big, easy-to-read screen (6.7″ or more)` });
    else {
      const i = notes.findIndex((n) => n.text.includes("bigger, easier-to-read"));
      notes[i] = { kind: "filter", text: `“${readability}” → a big, easy-to-read screen (6.7″ or more)` };
    }
  }
  const compact = findAny(lower, ["small", "compact", "one hand", "one-hand", "one handed", "one-handed", "small hands", "fits in my pocket", "pocketable", "mini", "صغير"]);
  const big = findAny(lower, ["big screen", "bigger screen", "large screen", "large display", "big display", "huge screen", "plus size", "شاشة كبيرة"]);
  if (compact && !readability && !/small budget/.test(lower)) {
    delete filters.minDisplayIn;
    filters.maxDisplayIn = 6.4;
    notes.push({ kind: "filter", text: `“${compact}” → screens up to 6.4″` });
  } else if (big && !readability) {
    filters.minDisplayIn = 6.7;
    notes.push({ kind: "filter", text: `“${big}” → screens 6.7″ or bigger` });
  }
  const light = findAny(lower, ["light", "lightweight", "not heavy", "too heavy", "heavy phones", "خفيف"]);
  if (light && !/light use|low light|light gaming/.test(lower)) {
    filters.maxWeightG = 195;
    notes.push({ kind: "filter", text: `“${light}” → 195 g or lighter` });
  }

  // "Best money can buy" means price is no object.
  const noLimit = /no limit|no budget|money is no object|any price|money can buy|price doesn'?t matter|regardless of price|flagship|مش فارق السعر/.test(lower);
  if (noLimit) {
    delete selection.value;
    delete triggers.value;
    const i = notes.findIndex((n) => n.text.includes("→ Value:"));
    if (i >= 0) notes.splice(i, 1);
    notes.push({ kind: "info", text: "Price is no object → ranked on capability only" });
  }

  // 4. Budget.
  const budget = parseBudget(text);
  if (budget) {
    filters.maxPriceUSD = budget.usd;
    if (budget.currency === "EGP" || budget.currency === "SAR") filters.budgetLocal = { amount: budget.amount, currency: budget.currency };
    notes.push({
      kind: "filter",
      text:
        budget.currency === "USD"
          ? `“${budget.original}” → US launch price up to $${budget.usd.toLocaleString("en-US")}`
          : `“${budget.original}” → about $${budget.usd.toLocaleString("en-US")} (${FX[budget.currency].label} at ${FX[budget.currency].perUSD}/$, ${FX[budget.currency].asOf}). Local shop prices are usually higher than US launch prices.`,
    });
  }

  // 5. Brands: hard filters only when clearly asked; ecosystem hints are just noted.
  const only: string[] = [];
  const not: string[] = [];
  // Accessories and computers say something about the person's ecosystem, not the phone they want.
  const brandText = lower.replace(/\b(apple watch|apple tv|airpods?|macbook|imac|mac|ipad|galaxy (?:watch|buds|tab)|pixel (?:watch|buds))\b/g, " ");
  // "no Samsung or Xiaomi": a negation carries through a list made only of brand names.
  const anyBrand = Object.values(BRANDS).flat().map(esc).join("|");
  const listedBefore = `(?:(?:${anyBrand})s?\\s*(?:,|\\bor\\b|\\band\\b|\\bnor\\b)\\s*(?:an?\\s+|the\\s+)?)*`;
  for (const [brand, words] of Object.entries(BRANDS)) {
    for (const w of words) {
      if (!wordRe(w).test(brandText) && !new RegExp(`\\b${esc(w)}s\\b`).test(brandText)) continue;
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
    words.some((w) => new RegExp(`(?:switch|switching|move|moving|change|changing)\\s+(?:away\\s+)?from\\s+(?:an?\\s+|my\\s+)?${esc(w)}`, "i").test(lower)),
  );
  if (leaving && !only.length) {
    not.push(leaving[0]);
    notes.push({ kind: "filter", text: `Switching away from ${BRAND_NAME[leaving[0]]} → ${BRAND_NAME[leaving[0]]} left out` });
  }
  if (/\bandroid\b|أندرويد|اندرويد/i.test(lower) && !/\b(no|not|avoid|without|hate)\s+android\b/i.test(lower) && !only.includes("apple")) {
    if (!not.includes("apple")) not.push("apple");
    notes.push({ kind: "filter", text: "“Android” → iPhones left out" });
  }
  if (/\b(no|not|avoid|without|hate)\s+android\b/i.test(lower) && !only.includes("apple")) only.push("apple");
  if (only.length) {
    filters.brands = only.filter((b) => !not.includes(b));
    notes.push({ kind: "filter", text: `Brand → only ${filters.brands.map((b) => BRAND_NAME[b]).join(" or ")}` });
  }
  const ex = not.filter((b) => !only.includes(b));
  if (ex.length) {
    filters.excludeBrands = ex;
    const already = notes.some((n) => n.kind === "filter" && (n.text.startsWith("“Android”") || n.text.startsWith("Switching away")));
    if (!already) notes.push({ kind: "filter", text: `Brand → leave out ${ex.map((b) => BRAND_NAME[b]).join(", ")}` });
  }
  if (/\b(mac|macbook|apple watch|airpods|ipad)\b/.test(lower) && !ex.includes("apple"))
    notes.push({ kind: "info", text: "You mentioned Apple devices — iPhones work best with those, so keep that in mind when comparing." });
  if (/\b(galaxy watch|galaxy buds|galaxy tab)\b/.test(lower) && !ex.includes("samsung"))
    notes.push({ kind: "info", text: "You mentioned Samsung devices — Galaxy phones pair most smoothly with those." });

  // No specific use named, but they did tell us something (budget, size, brand, "best phone"…):
  // rank the best all-rounder within those limits, rather than ranking on price alone.
  const ALL: PriorityId[] = ["photography", "video", "gaming", "battery", "productivity"];
  const namedUse = ALL.some((id) => selection[id]) || !!selection.travel || !!selection.ai;
  const allRounderWords = /all[- ]?rounder|overall|best phone|good phone|best smartphone|a bit of everything|everything|balanced|best (?:iphone|samsung|galaxy|pixel|android)/.test(lower);
  const toldUsSomething =
    allRounderWords || noLimit || !!selection.value || !!filters.maxPriceUSD || filters.maxDisplayIn !== undefined || filters.minDisplayIn !== undefined ||
    filters.maxWeightG !== undefined || only.length > 0 || not.length > 0;
  let allRounder = false;
  if (!namedUse && toldUsSomething) {
    allRounder = true;
    for (const id of ALL) if (!negated.has(id)) selection[id] = 2;
    notes.push({ kind: "priority", text: "No single use named → the best all-rounder: photos, video, gaming, battery and productivity weighted equally" });
  }

  const hasPriority = Object.keys(selection).length > 0;
  const ask: Understood["ask"] = [];
  if (!hasPriority || allRounder) ask.push("use");
  if (!filters.maxPriceUSD && !noLimit) ask.push("budget");

  const empty = !hasPriority && !filters.maxPriceUSD && !filters.brands?.length && !filters.excludeBrands?.length && filters.maxDisplayIn === undefined && filters.minDisplayIn === undefined;
  return { selection, filters, triggers, notes, ask, empty };
}

export const EXAMPLES = [
  "My battery dies by 3pm",
  "Best camera under 30,000 EGP",
  "Compact phone for my mom",
  "Gaming, Android, under $600",
  "Switching from iPhone, I film a lot of TikToks",
];
