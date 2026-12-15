// Manufacturer warranty in Egypt (eg) and Saudi Arabia (sa), per brand, from the brand's own warranty page.
//
// A term goes in only after the official page was opened and showed that figure (`checked` is that day). Terms are a
// list because pages give several: the phone, its battery, the charger, and sometimes a longer term with a condition
// (bought on the brand's own online store, or only from a given model on). Keep every condition the page states;
// never shorten a conditional term into a plain one. A brand or country missing here shows as "Data pending".
// The warranty is the brand's promise as published; local consumer law can add rights on top, which Basis does not
// summarise. lib/local-buy.ts (checkWarranty) enforces the shape; scripts/validate.ts runs it.
export const WARRANTY_PARTS = ["phone", "battery", "charger", "accessories"] as const;
export type WarrantyPart = (typeof WARRANTY_PARTS)[number];
export const WARRANTY_CONDITIONS = ["brand-online-store"] as const;
export type WarrantyCondition = (typeof WARRANTY_CONDITIONS)[number];

export interface WarrantyTerm {
  months: number;
  part: WarrantyPart;
  /** Only when the page attaches a condition to this term. */
  condition?: WarrantyCondition;
}

export interface WarrantyEntry {
  /** The brand's own warranty page for that country (https), opened on `checked`. */
  url: string;
  checked: string;
  terms: WarrantyTerm[];
  /** What the page said, in a line, for reviewers (not shown). */
  note?: string;
}

/** Keyed by the phone's identity.brand, exactly as written in data/phones. */
export const WARRANTY: Record<string, Partial<Record<"eg" | "sa", WarrantyEntry>>> = {
  Samsung: {
    eg: {
      url: "https://www.samsung.com/eg/support/warranty/",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 24, part: "phone", condition: "brand-online-store" },
      ],
      note: "Mobile phone: 12 months, local warranty; a second mobile-phone row: 24 months, 'exclusively when bought from the Samsung website, terms apply' (Arabic page).",
    },
  },
};
