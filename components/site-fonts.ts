import { IBM_Plex_Mono } from "next/font/google";

// The one mono face, shared by the home tour and the evidence/meta labels on every page (`--mono` in
// app/themes.css). IBM Plex Mono, so the whole site is one superfamily (Plex Serif, Sans and Mono). Downloaded at
// build time and served from Basis itself; nothing is requested from Google. It has no Arabic glyphs: Arabic pages
// use --sans for labels (themes.css) and the tour puts --font-sans right after it in its mono stack (cine.css).
export const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--cn-mono", display: "swap" });
