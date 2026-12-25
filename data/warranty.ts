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
    sa: {
      url: "https://www.samsung.com/sa_en/support/warranty/",
      checked: "2026-12-15",
      terms: [
        { months: 24, part: "phone" },
        { months: 24, part: "accessories" },
      ],
      note: "Hand held phone: 24 months, local warranty, back cover and straps not covered; accessories inside the product box: 24 months.",
    },
  },
  Apple: {
    eg: {
      url: "https://support.apple.com/en-eg/iphone/repair",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "accessories" },
      ],
      note: "Apple Limited Warranty covers the device and the Apple-branded accessories in the box for one year; battery wear from normal use is not covered. Saudi: apple.com/legal/statutory-warranty/ksaen.html describes 2-year consumer-law rights against seller/agent/manufacturer, not an Apple warranty term, so sa stays pending.",
    },
  },
  Xiaomi: {
    eg: {
      url: "https://www.mi.com/eg/support/warranty/",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 6, part: "battery" },
      ],
      note: "Arabic page: 12 months from the warranty certificate date (parts and software); battery 6 months; accessories not covered.",
    },
    sa: {
      url: "https://www.mi.com/sa-en/support/warranty/",
      checked: "2026-12-15",
      terms: [
        { months: 24, part: "phone" },
        { months: 24, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Two years for the host unit and an irremovable battery; six months for a removable battery, charger and data cable.",
    },
  },
  Honor: {
    eg: {
      url: "https://www.honor.com/eg/support/warranty-policy/phones/",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Arabic page: main product including battery 12 months; packaged cable 6 months; power adapter 6 months.",
    },
    sa: {
      url: "https://www.honor.com/sa-en/support/warranty-policy/phones/",
      checked: "2026-12-15",
      terms: [
        { months: 24, part: "phone" },
        { months: 24, part: "battery" },
        { months: 12, part: "charger" },
      ],
      note: "Main product including battery 24 months; packaged cable 12 months; power adapter 12 months.",
    },
  },
  OPPO: {
    eg: {
      url: "https://support.oppo.com/eg/warranty-policy/",
      checked: "2026-12-15",
      terms: [
        { months: 14, part: "phone" },
        { months: 14, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Arabic table: device 14 months, built-in battery 14 months, charger 6 months, earphone 6 months, all from the purchase date.",
    },
    sa: {
      url: "https://support.oppo.com/sa-en/warranty-policy/",
      checked: "2026-12-15",
      terms: [
        { months: 24, part: "phone" },
        { months: 24, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "OPPO phones sold in Saudi Arabia: device 24 months, battery 24 months, earphone/USB cable/adapter 6 months.",
    },
  },
  realme: {
    eg: {
      url: "https://www.realme.com/eg/legal/warranty-terms",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "battery" },
        { months: 6, part: "charger" },
        { months: 6, part: "accessories" },
      ],
      note: "Arabic table: phone 12 months, battery 12 months, charger and other accessories 6 months.",
    },
    sa: {
      url: "https://www.realme.com/mea-ar/legal/warranty-terms",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "charger" },
      ],
      note: "Arabic page, stated to apply only to realme phones sold in Saudi Arabia: phone 12 months, charger and USB cable 12 months.",
    },
  },
  vivo: {
    sa: {
      url: "https://www.vivo.com/sa/en/index/warrantyTerms",
      checked: "2026-12-15",
      terms: [
        { months: 24, part: "phone" },
        { months: 12, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Phone 24 months, built-in battery 12 months, external battery/charger/data cable/earphone 6 months. Egypt page (vivo.com/eg/ar/index/warrantyTerms): 12 months phone and battery, 14 months 'from V80 and newer models'; left pending because it is unclear which Basis models (V70, V70 FE, X500 Pro) the 14-month term covers.",
    },
  },
  Infinix: {
    eg: {
      url: "https://www.carlcare.com/eg/service-policy/infinix/",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "battery" },
        { months: 6, part: "charger" },
        { months: 6, part: "accessories" },
      ],
      note: "Carlcare (Transsion's official service brand) Egypt: smartphone 365 days, internal battery same as the phone, in-box charger/cable/earphone 6 months.",
    },
    sa: {
      url: "https://sa.infinixmobility.com/care/limited-warranty",
      checked: "2026-12-15",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "accessories" },
      ],
      note: "Infinix Limited Warranty, Saudi Arabia: product and accessories, one year from original retail purchase.",
    },
  },
  Tecno: {
    eg: {
      url: "https://www.carlcare.com/eg/service-policy/tecno/",
      checked: "2026-12-15",
      terms: [
        { months: 13, part: "phone" },
        { months: 13, part: "battery" },
        { months: 6, part: "charger" },
        { months: 6, part: "accessories" },
      ],
      note: "Carlcare Egypt: smartphones 12+1 months, internal battery same as the phone, in-box charger/cable/earphone 6 months. Saudi Carlcare page loaded empty; sa pending.",
    },
  },
  Motorola: {
    eg: {
      url: "https://help.motorola.com/hc/apps/settings/legal/global/en-gb/CGT1507061106.html",
      checked: "2026-12-23",
      terms: [
        { months: 12, part: "phone" },
        { months: 12, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Motorola Mobility LLC Limited Warranty, country table, Egypt, models All: phone 12, charger 6, USB cable 6, wired earphones 6, wireless earbuds 12, non-removable battery 12, removable battery 6, repairs 90 days. Accessories are left out of the terms because the table gives different periods per accessory. The battery term is the non-removable one, the kind these phones use. Global table with a row per country, not an Egypt-only page.",
    },
    sa: {
      url: "https://help.motorola.com/hc/apps/settings/legal/global/en-gb/CGT1507061106.html",
      checked: "2026-12-23",
      terms: [
        { months: 24, part: "phone" },
        { months: 24, part: "battery" },
        { months: 6, part: "charger" },
      ],
      note: "Same table, Saudi Arabia, models All: phone 24, charger 6, USB cable 6, wired earphones 6, wireless earbuds 24, non-removable battery 24, removable battery 6, repairs 90 days. Accessories left out and battery term as for Egypt.",
    },
  },
};
