import { Bricolage_Grotesque, DM_Mono, Instrument_Sans } from "next/font/google";

// The landing page's three faces. Like the site's other fonts they are downloaded at build time and
// served from Basis itself, so visitors never contact Google Fonts. Because next/font is called from this
// module, only pages that import it (the home page) preload them.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--cn-display", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--cn-mono", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--cn-body", display: "swap" });

export const CINE_FONTS = `${display.variable} ${mono.variable} ${body.variable}`;
