// Comparisons pre-built as their own pages at /vs/<a>-vs-<b>/ so search engines can read the verdicts.
// Every other pair still works live on /compare/. Keep this list curated (successors, same-price rivals,
// pairs buyers in Egypt and Saudi Arabia weigh up): pre-building every pair grows with the square of the
// phone count. Order within a pair doesn't matter; the URL sorts the slugs. Checked by scripts/validate.ts.
/** What /compare/ opens on: two phones sold in Egypt and Saudi Arabia, with a clear answer to nearly every question. */
export const START_PAIR: [string, string] = ["galaxy-s26", "xiaomi-17t"];

export const FEATURED_PAIRS: [string, string][] = [
  // Successors: is the new one worth it?
  ["galaxy-s25-ultra", "galaxy-s26-ultra"],
  ["iphone-17-pro", "iphone-18-pro"],
  ["iphone-17-pro-max", "iphone-18-pro-max"],
  ["pixel-10-pro", "pixel-11-pro"],
  ["pixel-10-pro-xl", "pixel-11-pro-xl"],
  ["redmi-note-15-pro-plus", "redmi-note-17-pro-max"],
  // Flagship rivals
  ["galaxy-s26-ultra", "iphone-18-pro-max"],
  ["galaxy-s26-ultra", "xiaomi-17-ultra"],
  ["iphone-18-pro-max", "xiaomi-17-ultra"],
  ["galaxy-s26-ultra", "pixel-11-pro-xl"],
  ["iphone-18-pro-max", "pixel-11-pro-xl"],
  ["iphone-18-pro", "pixel-11-pro"],
  ["galaxy-s26-plus", "iphone-18-pro"],
  ["galaxy-s26-ultra", "oppo-find-x10-pro-max"],
  ["oppo-find-x10-pro-max", "xiaomi-17-ultra"],
  ["galaxy-z-fold8", "pixel-11-pro-fold"],
  // Lower flagships
  ["galaxy-s26", "pixel-11"],
  ["galaxy-s26", "oneplus-15"],
  ["oneplus-15", "pixel-11"],
  ["galaxy-s26", "xiaomi-17t"],
  ["galaxy-s26-plus", "xiaomi-17t-pro"],
  ["iphone-17-pro", "xiaomi-17t-pro"],
  // Mid-range
  ["iphone-17e", "pixel-10a"],
  ["galaxy-a57", "pixel-10a"],
  ["nothing-phone-4a-pro", "pixel-10a"],
  ["nothing-phone-4a", "nothing-phone-4a-pro"],
  ["nothing-phone-4a", "nothing-phone-4b"],
  ["galaxy-a57", "redmi-note-15-pro-plus"],
  ["galaxy-a57", "realme-16-pro-plus"],
  ["realme-16-pro-plus", "redmi-note-15-pro-plus"],
  ["realme-16-pro-plus", "vivo-v70"],
  ["galaxy-a57", "galaxy-s26-fe"],
  ["galaxy-s26-fe", "honor-600"],
  ["galaxy-a37", "redmi-note-15-pro-5g"],
  // Budget
  ["galaxy-a17-5g", "redmi-note-15-5g"],
  ["galaxy-a27", "redmi-note-15-5g"],
  ["galaxy-a17-5g", "moto-g-2026"],
];
