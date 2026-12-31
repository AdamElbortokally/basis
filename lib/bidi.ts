// Figures inside Arabic text. A browser lays "1–120Hz", "1080 × 2340", "12-bit" or "HDR10+" out right to left when they
// follow an Arabic word, so a reader sees "120Hz–1". Each such run is wrapped in a left-to-right isolate: two invisible
// characters around it, with every visible character left as written.
import type { Locale } from "./i18n.ts";

const LRI = "\u2066";
const PDI = "\u2069";

/** Text between Arabic letters, Arabic punctuation, quotes, direction marks and unfilled {placeholders}; a sentence, a clause or a list item ends a run too. */
const RUN = /(?:(?![;:,.](?:\s|$)| — )[^\u0600-\u06ff«»{}\u200e\u200f\n])+/g;
/** A lone number, clock time, date with dots or slashes, or percentage already reads correctly. */
const PLAIN = /^[\d.,:/]+%?$/;

/** Safe to run twice: marks already there are dropped first, so a figure placed into a sentence is marked with its neighbours. */
export function ltrFigures(text: string): string {
  const s = withoutMarks(text);
  if (!/\d|[A-Za-z]\+/.test(s)) return s;
  if (!/[\u0600-\u06ff\u200f]/.test(s)) return LRI + s + PDI;
  return s.replace(RUN, mark);
}

function mark(run: string): string {
  const [, before, core, after] = /^([^\p{L}\p{N}($£€₹~+±]*)([\s\S]*?)([^\p{L}\p{N})%+"″°×$£€₹]*)$/u.exec(run)!;
  // A bracket whose partner is in another run stays outside: "4x (100 mm، 48MP)".
  const lone = loneBracket(core);
  if (lone >= 0) return before + mark(core.slice(0, lone)) + core[lone] + mark(core.slice(lone + 1)) + after;
  if (!/\d|[A-Za-z]\+$/.test(core) || PLAIN.test(core)) return run; // "FHD+" has no digit, but its plus would jump to the front
  return before + LRI + core + PDI + after;
}

/** Where the first bracket without a partner is, or -1. */
function loneBracket(s: string): number {
  const open: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") open.push(i);
    else if (s[i] === ")" && open.pop() === undefined) return i;
  }
  return open[0] ?? -1;
}

/** One figure or date about to be placed in a translated sentence. */
export const figureIn = (locale: Locale, s: string) => (locale === "ar" ? ltrFigures(s) : s);

/** The same text without the invisible marks, for anything that is not visible page text. */
export const withoutMarks = (s: string) => s.replace(/[\u2066\u2069]/g, "");
