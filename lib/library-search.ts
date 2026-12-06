// The phone library's search box (components/PhoneLibrary.tsx). Pure, so scripts/test-library-search.ts can run it.
//
// People type searches the way they would into a search engine: "samsung phone price", "سعر ايفون 17 في مصر",
// "موبايل شاومي". Every meaningful word must match the phone's name or brand, but the words that only say
// "a phone, its price, here" are not required, so those searches find the phone instead of nothing.
import { normalize } from "./features.ts";
import { fullName } from "./names.ts";
import type { PhoneData } from "./types.ts";

/** Arabic spellings of brand and model words (after normalize()), mapped to the Latin word in the phone names. */
export const AR_WORDS: Record<string, string> = {
  سامسونج: "samsung", سامسونغ: "samsung", جالاكسي: "galaxy", جالكسي: "galaxy", جلاكسي: "galaxy", غالاكسي: "galaxy",
  ابل: "apple", ايفون: "iphone", جوجل: "google", غوغل: "google", بكسل: "pixel", بيكسل: "pixel",
  شاومي: "xiaomi", شياومي: "xiaomi", ريدمي: "redmi", بوكو: "poco", هونر: "honor", هونور: "honor", اوبو: "oppo",
  رينو: "reno", فايند: "find", ريلمي: "realme", انفينكس: "infinix", تكنو: "tecno", تيكنو: "tecno", فيفو: "vivo",
  موتورولا: "motorola", موتو: "moto", ونبلس: "oneplus", نثنج: "nothing", نوثينج: "nothing",
  برو: "pro", ماكس: "max", الترا: "ultra", الترى: "ultra", بلس: "plus", لايت: "lite", فولد: "fold", فليب: "flip",
  نوت: "note", ميني: "mini", نيو: "neo", سبارك: "spark", كامون: "camon", هوت: "hot",
};

/**
 * Words that say "a phone", "its price" or "here" rather than which phone (after normalize()). They are not
 * required to match, but they still count when they do: "Nothing Phone" keeps matching on "phone".
 */
export const FILLER = new Set([
  "phone", "phones", "mobile", "mobiles", "smartphone", "smartphones", "cell", "cellphone",
  "price", "prices", "cost", "specs", "spec", "specifications", "review", "buy", "best", "new",
  "in", "for", "the", "a", "egypt", "saudi", "arabia", "ksa", "uae", "egp", "sar",
  "موبايل", "موبايلات", "موبيل", "جوال", "جوالات", "تليفون", "تلفون", "هاتف", "هواتف", "تلفونات",
  "سعر", "اسعار", "مواصفات", "مراجعه", "شراء", "جديد", "افضل",
  "في", "ب", "مصر", "السعوديه", "سعوديه", "المملكه", "الامارات", "امارات", "جنيه", "ريال",
]);

/** The query as Latin words: Arabic digits as 0-9, Arabic brand and model words as their Latin name. */
export function queryWords(query: string): string[] {
  return normalize(query)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/(^| )(?:ون|وان) بلس(?= |$)/g, "$1oneplus")
    .split(" ")
    .filter(Boolean)
    .map((w) => AR_WORDS[w] ?? AR_WORDS[w.replace(/^ال/, "")] ?? w);
}

const isFiller = (w: string) => FILLER.has(w) || FILLER.has(w.replace(/^ال/, ""));

/** Every word of the query that is not filler must appear in the phone's name or brand, in any order. */
export function libraryMatch(p: PhoneData, query: string): boolean {
  const name = fullName(p);
  // "s26" and "s 26", "17pro" and "17 pro" all match: the name is also searched without spaces and with letters and digits apart.
  const hay = normalize(`${name} ${p.identity.brand} ${name.replace(/\s+/g, "")} ${name.replace(/([a-z])(\d)/gi, "$1 $2")}`);
  return queryWords(query).every((w) => hay.includes(w) || isFiller(w));
}
