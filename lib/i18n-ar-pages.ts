// Arabic UI strings added by the pages workstream (phone, library, compare, glossary, methodology, SEO).
// Same rules as lib/i18n-ar.ts: keyed by the exact English text, Western digits kept, and never a key that is
// already in lib/i18n-ar.ts or another lib/i18n-ar-*.ts file (scripts/check-i18n.ts fails on duplicates).
// Kept apart from the main list so parallel branches do not edit the same lines; merge into lib/i18n-ar.ts later.
export const AR_PAGES: Record<string, string> = {
  "Includes one area that rests on fewer than 3 evidenced factors: {list}.": "يشمل مجالًا واحدًا مبنيًا على أقل من 3 عوامل موثقة: {list}.",
  "Includes two areas that rest on fewer than 3 evidenced factors: {list}.": "يشمل مجالين مبنيين على أقل من 3 عوامل موثقة: {list}.",
  "Ahead on {factor}: {value} · the {other}: {otherValue}": "متفوق في {factor}: {value} · {other}: {otherValue}",
  "Behind on {factor}: {value} · the {other}: {otherValue}": "متأخر في {factor}: {value} · {other}: {otherValue}",
  "In short": "باختصار",
  "Great for": "مناسب لـ",
  "Less ideal for": "أقل ملاءمة لـ",
  "The full verdict": "الحكم الكامل",
  "Clear all filters": "مسح كل عوامل التصفية",
};
