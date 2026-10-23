// "Tell us what you need" — turns a plain-language request into matcher
// priorities and filters. Deliberately rule-based, not an AI model:
//   - it runs in the browser, instantly, for free, with no server to fail;
//   - every decision is shown to the user ("you wrote 'camera' → Photography");
//   - the same sentence always gives the same answer.
// The output only sets the matcher's existing inputs. Ranking still uses the
// published formula, so nothing here can invent a score.

import type { MatchFilters, Selection } from "./matcher.ts";
import type { PriorityId } from "./types.ts";

export interface Understood {
  selection: Selection;
  filters: MatchFilters;
  /** Human-readable trace of what was understood and why. */
  notes: { kind: "priority" | "filter" | "info"; text: string }[];
  /** True when nothing usable was recognised. */
  empty: boolean;
}

/** Words and phrases that point to each priority. Matched on word boundaries, case-insensitive. */
const KEYWORDS: Record<PriorityId, string[]> = {
  photography: [
    "photo", "photos", "photography", "picture", "pictures", "pics", "camera", "cameras", "selfie", "selfies", "zoom",
    "portrait", "portraits", "night shots", "low light", "instagram", "landscape", "landscapes", "concert", "concerts",
    "kids photos", "pet photos", "تصوير", "صور", "كاميرا",
  ],
  video: [
    "video", "videos", "vlog", "vlogging", "filming", "film", "youtube", "tiktok", "reels", "content creator",
    "content creation", "record", "recording", "cinematic", "slow motion", "فيديو",
  ],
  gaming: [
    "game", "games", "gaming", "gamer", "pubg", "fortnite", "genshin", "call of duty", "cod mobile", "fps", "esports",
    "emulator", "emulators", "ألعاب", "العاب", "جيمنج",
  ],
  battery: [
    "battery", "batteries", "battery life", "all day", "all-day", "lasts long", "last long", "long lasting", "endurance",
    "charging", "charge", "fast charging", "بطارية", "شحن",
  ],
  productivity: [
    "work", "working", "productivity", "office", "email", "emails", "documents", "docs", "spreadsheets", "excel", "multitask",
    "multitasking", "business", "school", "university", "college", "study", "studying", "student", "notes", "big screen",
    "large screen", "updates", "long term", "long-term", "keep it for years", "years", "شغل", "دراسة", "جامعة",
  ],
  travel: [
    "travel", "traveling", "travelling", "trip", "trips", "abroad", "esim", "e-sim", "dual sim", "satellite", "hiking",
    "camping", "off grid", "off-grid", "roaming", "سفر",
  ],
  ai: ["ai", "artificial intelligence", "gemini", "galaxy ai", "apple intelligence", "chatgpt", "on-device ai", "ذكاء اصطناعي"],
  value: [
    "value", "cheap", "cheaper", "cheapest", "budget", "affordable", "price", "money", "worth it", "bang for buck",
    "bang for the buck", "not too expensive", "inexpensive", "سعر", "رخيص",
  ],
};

const STRONG = [
  "most", "mostly", "mainly", "main", "really", "very", "a lot", "lots", "always", "every day", "everyday", "daily", "must",
  "need", "needs", "top priority", "priority", "important", "best", "serious", "heavy", "heavily", "love", "obsessed",
  "professional", "constantly", "all the time", "جدا", "أهم", "مهم", "ممتاز", "ممتازة", "قوي", "قوية",
];
const WEAK = [
  "sometimes", "occasionally", "a bit", "a little", "bit of", "some", "casual", "casually", "light use", "light gaming", "nice to have",
  "not much", "rarely", "maybe", "bonus", "احيانا", "أحيانا",
];
const NEGATIVE = ["don't care", "dont care", "do not care", "not important", "never", "no need", "don't need", "dont need", "don't play", "dont play", "not into", "not a gamer", "not interested"];

const BRANDS: Record<string, string[]> = {
  apple: ["apple", "iphone", "ios"],
  samsung: ["samsung", "galaxy"],
  google: ["google", "pixel"],
  oneplus: ["oneplus", "one plus"],
  xiaomi: ["xiaomi"],
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// Arabic words often carry a joined "و" (and) or "ال" (the) prefix, so those are allowed before a match.
const wordRe = (w: string) =>
  new RegExp(`(^|[^\\p{L}\\p{N}])${/[\u0600-\u06FF]/.test(w) ? "(?:و|ال|وال)?" : ""}${esc(w)}(?=$|[^\\p{L}\\p{N}])`, "iu");

/** Split into clauses so "great camera but I don't care about games" treats each part separately. */
function clauses(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .split(/[.,;!?\n،]+|\bbut\b|\balso\b|\band\b|\bplus\b|\bwhile\b|\bthough\b|\bلكن\b|\bو\b/u)
    .map((c) => c.trim())
    .filter(Boolean);
}

function findAny(clause: string, words: string[]): string | null {
  for (const w of [...words].sort((a, b) => b.length - a.length)) if (wordRe(w).test(clause)) return w;
  return null;
}

function parseBudget(text: string): number | null {
  const t = text.toLowerCase().replace(/,/g, "");
  const m =
    t.match(/(?:under|below|less than|max(?:imum)?|up to|no more than|budget(?: of| is)?|around|about|<)\s*(?:usd\s*)?\$?\s*(\d{3,5})(k)?\b/) ||
    t.match(/\$\s*(\d{3,5})(k)?\b/) ||
    t.match(/\b(\d{3,5})(k)?\s*(?:usd|dollars?|\$)/);
  if (!m) return null;
  let n = Number(m[1]);
  if (m[2]) n *= 1000;
  return n >= 100 && n <= 5000 ? n : null;
}

const LABEL: Record<number, string> = { 1: "Nice to have", 2: "Important", 3: "Most important" };
const NAMES: Record<PriorityId, string> = {
  photography: "Photography", video: "Video", gaming: "Gaming", battery: "Battery", productivity: "Productivity",
  travel: "Travel", ai: "AI", value: "Value",
};

export function understand(input: string): Understood {
  const text = input.trim();
  const selection: Selection = {};
  const filters: MatchFilters = {};
  const notes: Understood["notes"] = [];
  if (!text) return { selection, filters, notes, empty: true };

  const negated = new Set<PriorityId>();
  const why: Partial<Record<PriorityId, string>> = {};
  for (const clause of clauses(text)) {
    const neg = findAny(clause, NEGATIVE);
    for (const id of Object.keys(KEYWORDS) as PriorityId[]) {
      const hit = findAny(clause, KEYWORDS[id]);
      if (!hit) continue;
      if (neg) {
        negated.add(id);
        delete selection[id];
        why[id] = `“${hit}” with “${neg}” → ${NAMES[id]} left off`;
        continue;
      }
      if (negated.has(id)) continue;
      const strong = findAny(clause, STRONG);
      const weak = findAny(clause, WEAK);
      const weight = weak && !strong ? 1 : strong ? 3 : 2;
      if ((selection[id] ?? 0) < weight) {
        selection[id] = weight;
        why[id] = `“${hit}”${weight === 3 ? ` + “${strong}”` : weight === 1 ? ` + “${weak}”` : ""} → ${NAMES[id]}: ${LABEL[weight]}`;
      }
    }
  }
  for (const id of Object.keys(why) as PriorityId[]) notes.push({ kind: negated.has(id) ? "info" : "priority", text: why[id]! });

  const budget = parseBudget(text);
  if (budget) {
    filters.maxPriceUSD = budget;
    notes.push({ kind: "filter", text: `Budget → US launch price up to $${budget.toLocaleString("en-US")}` });
    if (!selection.value && !negated.has("value")) {
      selection.value = 1;
      notes.push({ kind: "priority", text: `A budget was given → Value: Nice to have` });
    }
  }

  const lower = text.toLowerCase();
  const only: string[] = [];
  const not: string[] = [];
  for (const [brand, words] of Object.entries(BRANDS)) {
    for (const w of words) {
      if (new RegExp(`(?:no|not|avoid|without|hate|except|anything but|don't want(?: an?)?|dont want(?: an?)?)\\s+(?:an?\\s+)?${esc(w)}s?\\b`, "i").test(lower)) {
        if (!not.includes(brand)) not.push(brand);
      } else if (new RegExp(`(?:only|must be|has to be|prefer|want(?: an?)?|need(?: an?)?|looking for(?: an?)?)\\s+(?:an?\\s+)?${esc(w)}s?\\b|\\b${esc(w)}s?\\s+only\\b`, "i").test(lower)) {
        if (!only.includes(brand)) only.push(brand);
      }
    }
  }
  if (/\bandroid\b/i.test(lower) && !/\b(no|not|avoid|without|hate)\s+android\b/i.test(lower) && !only.includes("apple")) {
    if (!not.includes("apple")) not.push("apple");
    notes.push({ kind: "filter", text: "“Android” → iPhones left out" });
  }
  if (/\b(no|not|avoid|without|hate)\s+android\b/i.test(lower)) {
    if (!only.includes("apple")) only.push("apple");
  }
  if (only.length) {
    filters.brands = only.filter((b) => !not.includes(b));
    notes.push({ kind: "filter", text: `Brand → only ${filters.brands.map((b) => b[0].toUpperCase() + b.slice(1)).join(" or ")}` });
  }
  const ex = not.filter((b) => !only.includes(b));
  if (ex.length) {
    filters.excludeBrands = ex;
    if (!notes.some((n) => n.text.startsWith("“Android”") && ex.length === 1 && ex[0] === "apple"))
      notes.push({ kind: "filter", text: `Brand → leave out ${ex.map((b) => b[0].toUpperCase() + b.slice(1)).join(", ")}` });
  }

  const empty = Object.keys(selection).length === 0 && !filters.maxPriceUSD && !filters.brands?.length && !filters.excludeBrands?.length;
  return { selection, filters, notes, empty };
}

export const EXAMPLES = [
  "I take a lot of photos of my kids and need the battery to last all day",
  "Mostly gaming, budget under $900, Android",
  "Work phone for emails and documents, I travel abroad a lot",
  "I film YouTube videos and sometimes play games, no iPhone",
];
