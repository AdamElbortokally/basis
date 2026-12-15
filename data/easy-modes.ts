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
  Samsung: {
    name: "Easy mode",
    url: "https://www.samsung.com/ae/support/mobile-devices/using-easy-mode-on-my-samsung-phone/",
    checked: "2026-12-15",
    note: "Samsung Gulf support (last updated 2026-06-24): enlarges icons, fonts and spacing on Galaxy phones.",
  },
};
