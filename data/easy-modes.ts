// Simplified-interface modes each brand documents on its own official help page, for /easy/.
//
// An entry goes in only after the brand's official page (its own domain) was opened and showed the mode, with the
// mode's name as the page gives it. `minOs` is set only when the page names the first software version; a phone
// whose software can't be matched to the page doesn't count. A brand missing here has no documented mode (or none
// opened yet) and its phones are never easy picks. lib/easy.ts (checkEasyModes) enforces the shape.
export interface EasyMode {
  /** The mode's name as the brand's page writes it, e.g. "Easy mode". */
  name: string;
  /** The brand's own help or support page that documents it. */
  url: string;
  checked: string;
  /** For reviewers: what the page showed (not shown). */
  note?: string;
}

/** Keyed by identity.brand, exactly as written in data/phones. */
export const EASY_MODES: Record<string, EasyMode> = {};
