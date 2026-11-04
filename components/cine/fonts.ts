import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { mono } from "../site-fonts.ts";

// The landing page's faces. Like the site's other fonts they are downloaded at build time and served from
// Basis itself, so visitors never contact Google Fonts. The mono face lives in components/site-fonts.ts
// because inner pages use it for evidence labels too; the display and body faces stay home-page only.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--cn-display", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--cn-body", display: "swap" });

export const CINE_FONTS = `${display.variable} ${mono.variable} ${body.variable}`;
