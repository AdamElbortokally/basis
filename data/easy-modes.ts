// Simplified-interface modes each brand documents on its own official help page, for /easy/.
//
// An entry goes in only after the brand's official page (its own domain) was opened and showed the mode, with the
// mode's name as the page gives it. When the page limits the mode to certain models or software, list the phones it
// covers in `only` (slugs); a phone not listed then doesn't count. Leave `only` out when the page presents the mode
// as part of the brand's current phone software without limits. A brand missing here has no documented mode (or none
// opened yet) and its phones are never easy picks. lib/easy.ts (checkEasyModes) enforces the shape.
export interface EasyMode {
  /** The mode's name as the brand's page writes it, e.g. "Easy mode". */
  name: string;
  /** The brand's own help or support page that documents it. */
  url: string;
  checked: string;
  /** Slugs of the only phones the page's limits cover; absent = the brand's phones as the page presents it. */
  only?: string[];
  /** For reviewers: what the page showed (not shown). */
  note?: string;
}

/** Keyed by identity.brand, exactly as written in data/phones. */
export const EASY_MODES: Record<string, EasyMode> = {
  Apple: {
    name: "Assistive Access",
    url: "https://support.apple.com/en-eg/guide/assistive-access-iphone/welcome/ios",
    checked: "2026-12-15",
    note: "Apple's Assistive Access User Guide for iPhone: a simplified interface a trusted supporter can set up.",
  },
  Google: {
    name: "Simple View",
    url: "https://support.google.com/pixelphone/answer/15683160",
    checked: "2026-12-15",
    note: "Pixel Phone Help: larger text and icons, simplified home screen, 3-button navigation; Settings > Accessibility > Simple View.",
  },
  Honor: {
    name: "Simple mode",
    url: "https://www.honor.com/uk/support/content/en-us15887778/",
    checked: "2026-12-15",
    note: "HONOR support: Settings > System & updates > Simple mode; larger icons and fonts, louder volume.",
  },
  Motorola: {
    name: "Easy mode",
    url: "https://help.motorola.com/hc/3700/16/na/en-us/CG2117832917.html",
    checked: "2026-12-23",
    only: ["moto-g-2026"],
    note: "Motorola help, 'Simplify your phone (Android 16) - moto g - 2026': essentials-only layout, larger text and icons, three-button navigation; Settings > System > Easy mode. Page is for the moto g 2026 only.",
  },
  realme: {
    name: "Simple Mode",
    url: "https://www.realme.com/eu/realme-ui",
    checked: "2026-12-23",
    note: "realme UI page (Europe): 'Simple Mode' under Mode; makes icons larger and easier to see and interact with. Page gives no model or version limits.",
  },
  Samsung: {
    name: "Easy mode",
    url: "https://www.samsung.com/ae/support/mobile-devices/using-easy-mode-on-my-samsung-phone/",
    checked: "2026-12-15",
    note: "Samsung Gulf support (last updated 2026-06-24): enlarges icons, fonts and spacing on Galaxy phones.",
  },
};
