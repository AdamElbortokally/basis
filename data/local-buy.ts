// What you get when you buy a phone in Egypt (eg) or Saudi Arabia (sa), per phone, from the brand's own country page.
//
// Whether it is officially sold is NOT here: that is data/availability.ts. This file holds only what the official
// country product or specs page states for that market: storage options, SIM slots, eSIM, and what is in the box.
// Each fact carries the page it came from and the day it was opened; a fact the page doesn't state stays out
// (shown as "Data pending"). Never copy a fact from another country's page or from the brand's global page.
// lib/local-buy.ts (checkLocalBuy) enforces the shape; scripts/validate.ts runs it.
export interface Fact<T> {
  value: T;
  /** The official country page (https) that states it. */
  url: string;
  checked: string;
}

export interface LocalBuy {
  /** Storage / RAM options as the country page lists them, e.g. ["256 GB / 12 GB", "512 GB / 12 GB"]. */
  variants?: Fact<string[]>;
  /** Physical SIM slots (nano-SIM) on the model sold there. */
  simSlots?: Fact<number>;
  /** eSIM supported on the model sold there. */
  esim?: Fact<boolean>;
  /** Charger in the box; with its wattage when the page states it. */
  charger?: Fact<{ included: boolean; watts?: number }>;
  /** USB cable in the box. */
  cable?: Fact<boolean>;
}

// Storage lists are every storage / RAM option the country buy page offered on the day (in or out of stock).
// Charger "no" lines come from the buy page's footnote ("travel adapter not included"); a page that is silent stays out.
export const LOCAL_BUY: Record<
  string,
  Partial<Record<"eg" | "sa", LocalBuy>>
> = {
  "galaxy-s26-ultra": {
    eg: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 16 GB"],
        url: "https://www.samsung.com/eg/smartphones/galaxy-s26-ultra/buy/",
        checked: "2026-12-15",
      },
    },
    sa: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 16 GB"],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-s26-ultra/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-s25-ultra": {
    eg: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 12 GB"],
        url: "https://www.samsung.com/eg/smartphones/galaxy-s25-ultra/buy/",
        checked: "2026-12-15",
      },
    },
    sa: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 12 GB"],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-s25-ultra/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-z-fold8": {
    eg: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 16 GB"],
        url: "https://www.samsung.com/eg/smartphones/galaxy-z-fold8/buy/",
        checked: "2026-12-15",
      },
    },
    sa: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB", "1 TB / 16 GB"],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-z-fold8/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-z-flip8": {
    sa: {
      variants: {
        value: ["256 GB / 12 GB", "512 GB / 12 GB"],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-z-flip8/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-a57": {
    eg: {
      variants: {
        value: ["256 GB / 8 GB", "256 GB / 12 GB", "512 GB / 12 GB"],
        url: "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a57-5g/buy/",
        checked: "2026-12-15",
      },
    },
    sa: {
      variants: {
        value: [
          "128 GB / 8 GB",
          "256 GB / 8 GB",
          "256 GB / 12 GB",
          "512 GB / 12 GB",
        ],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a57-5g/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-a37": {
    eg: {
      variants: {
        value: ["128 GB / 8 GB", "256 GB / 8 GB", "256 GB / 12 GB"],
        url: "https://www.samsung.com/eg/smartphones/galaxy-a/galaxy-a37-5g/buy/",
        checked: "2026-12-15",
      },
    },
    sa: {
      variants: {
        value: ["128 GB / 8 GB", "256 GB / 8 GB"],
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-a/galaxy-a37-5g/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-s26": {
    sa: {
      charger: {
        value: { included: false },
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-s26-plus": {
    sa: {
      charger: {
        value: { included: false },
        url: "https://www.samsung.com/sa_en/smartphones/galaxy-s26/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "galaxy-s26-fe": {
    eg: {
      charger: {
        value: { included: false },
        url: "https://www.samsung.com/eg/smartphones/galaxy-s26/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "honor-magic9-pro-max": {
    sa: {
      variants: { value: ["256 GB / 12 GB", "512 GB / 12 GB"], url: "https://www.honor.com/sa-en/phones/honor-magic9-pro-max/spec/", checked: "2026-12-29" },
      esim: { value: true, url: "https://www.honor.com/sa-en/phones/honor-magic9-pro-max/spec/", checked: "2026-12-29" },
    },
  },
  "nothing-phone-4a": {
    sa: {
      variants: { value: ["128 GB / 8 GB", "256 GB / 8 GB", "256 GB / 12 GB"], url: "https://sa.nothing.tech/products/phone-4a", checked: "2026-12-30" },
      simSlots: { value: 2, url: "https://sa.nothing.tech/products/phone-4a", checked: "2026-12-30" },
      esim: { value: false, url: "https://sa.nothing.tech/products/phone-4a", checked: "2026-12-30" },
      cable: { value: true, url: "https://sa.nothing.tech/products/phone-4a", checked: "2026-12-30" },
    },
  },
  "nothing-phone-4b": {
    sa: {
      variants: { value: ["128 GB / 8 GB"], url: "https://sa.nothing.tech/products/phone-4b", checked: "2026-12-30" },
      simSlots: { value: 2, url: "https://sa.nothing.tech/products/phone-4b", checked: "2026-12-30" },
      esim: { value: false, url: "https://sa.nothing.tech/products/phone-4b", checked: "2026-12-30" },
      cable: { value: true, url: "https://sa.nothing.tech/products/phone-4b", checked: "2026-12-30" },
    },
  },
  "honor-x9e-pro": {
    eg: { variants: { value: ["256 GB / 8 GB"], url: "https://www.honor.com/eg/phones/honor-x9e-pro/spec/", checked: "2026-12-29" }, simSlots: { value: 2, url: "https://www.honor.com/eg/phones/honor-x9e-pro/spec/", checked: "2026-12-29" } },
    sa: { variants: { value: ["256 GB / 8 GB","256 GB / 12 GB"], url: "https://www.honor.com/sa-en/phones/honor-x9e-pro/spec/", checked: "2026-12-29" }, simSlots: { value: 2, url: "https://www.honor.com/sa-en/phones/honor-x9e-pro/spec/", checked: "2026-12-29" } },
  },
  "honor-600-pro": {
    sa: {
      variants: {
        value: ["512 GB / 12 GB"],
        url: "https://www.honor.com/sa-en/phones/honor-600-pro/buy/",
        checked: "2026-12-15",
      },
    },
  },
  "oppo-reno16": {
    sa: {
      variants: {
        value: ["256 GB / 8 GB", "256 GB / 12 GB"],
        url: "https://www.oppo.com/sa-en/product/reno16-5g.P.P1100991",
        checked: "2026-12-15",
      },
    },
  },
  "oppo-reno16-pro": {
    sa: {
      variants: {
        value: ["512 GB / 12 GB"],
        url: "https://www.oppo.com/sa-en/product/reno16-pro.P.P1100992",
        checked: "2026-12-15",
      },
    },
  },
  // Batch B4 (2026-12-21): the brands' Saudi spec pages ("RAM & ROM", "Card Slot"/"SIM", "eSIM", "In the Box").
  // Charger wattage is from each vivo page's FlashCharge footnote on its standard charger; realme's page gives none. eSIM is left out where the page is silent. realme's Egypt page
  // mixes regions (it lists a Europe-only eSIM line), so Egypt stays pending.
  "vivo-x300-pro": {
    sa: {
      variants: { value: ["512 GB / 16 GB"], url: "https://www.vivo.com/sa/en/products/param/x300-pro", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/x300-pro", checked: "2026-12-21" },
      esim: { value: true, url: "https://www.vivo.com/sa/en/products/param/x300-pro", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 90 }, url: "https://www.vivo.com/sa/en/products/param/x300-pro", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/x300-pro", checked: "2026-12-21" },
    },
  },
  "vivo-x300-fe": {
    sa: {
      variants: { value: ["256 GB / 12 GB", "512 GB / 12 GB"], url: "https://www.vivo.com/sa/en/products/param/x300-fe", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/x300-fe", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 90 }, url: "https://www.vivo.com/sa/en/products/param/x300-fe", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/x300-fe", checked: "2026-12-21" },
    },
  },
  "vivo-x300-ultra": {
    sa: {
      variants: { value: ["512 GB / 16 GB"], url: "https://www.vivo.com/sa/en/products/param/x300-ultra", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/x300-ultra", checked: "2026-12-21" },
      esim: { value: true, url: "https://www.vivo.com/sa/en/products/param/x300-ultra", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 100 }, url: "https://www.vivo.com/sa/en/products/param/x300-ultra", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/x300-ultra", checked: "2026-12-21" },
    },
  },
  "vivo-x500-pro-max": {
    sa: {
      variants: { value: ["512 GB / 12 GB"], url: "https://www.vivo.com/sa/en/products/param/x500-pro-max", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/x500-pro-max", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 90 }, url: "https://www.vivo.com/sa/en/products/param/x500-pro-max", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/x500-pro-max", checked: "2026-12-21" },
    },
  },
  "vivo-v80": {
    sa: {
      variants: { value: ["256 GB / 8 GB", "512 GB / 8 GB"], url: "https://www.vivo.com/sa/en/products/param/v80", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/v80", checked: "2026-12-21" },
      esim: { value: true, url: "https://www.vivo.com/sa/en/products/param/v80", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 90 }, url: "https://www.vivo.com/sa/en/products/param/v80", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/v80", checked: "2026-12-21" },
    },
  },
  "vivo-x500": {
    sa: {
      variants: { value: ["256 GB / 12 GB"], url: "https://www.vivo.com/sa/en/products/param/x500", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/x500", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 90 }, url: "https://www.vivo.com/sa/en/products/param/x500", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/x500", checked: "2026-12-21" },
    },
  },
  "vivo-v80-lite": {
    sa: {
      variants: { value: ["128 GB / 8 GB", "256 GB / 8 GB"], url: "https://www.vivo.com/sa/en/products/param/v80-lite-5g", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.vivo.com/sa/en/products/param/v80-lite-5g", checked: "2026-12-21" },
      charger: { value: { included: true, watts: 44 }, url: "https://www.vivo.com/sa/en/products/param/v80-lite-5g", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.vivo.com/sa/en/products/param/v80-lite-5g", checked: "2026-12-21" },
    },
  },
  "realme-16-pro": {
    sa: {
      variants: { value: ["256 GB / 12 GB"], url: "https://www.realme.com/sa-en/realme-16-pro-5g/specs", checked: "2026-12-21" },
      simSlots: { value: 2, url: "https://www.realme.com/sa-en/realme-16-pro-5g/specs", checked: "2026-12-21" },
      esim: { value: false, url: "https://www.realme.com/sa-en/realme-16-pro-5g/specs", checked: "2026-12-21" },
      charger: { value: { included: true }, url: "https://www.realme.com/sa-en/realme-16-pro-5g/specs", checked: "2026-12-21" },
      cable: { value: true, url: "https://www.realme.com/sa-en/realme-16-pro-5g/specs", checked: "2026-12-21" },
    },
  },
};
