import { IBM_Plex_Mono, IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";

// The English faces, declared once. "app/(en)/layout.tsx" and app/global-not-found.tsx both import these, so
// next/font emits a single @font-face stylesheet for them. Declaring the same family in two modules makes Next
// write a second, duplicate font stylesheet that every page then loads as an extra render-blocking request.
// Downloaded at build time and served from Basis itself; nothing is requested from Google.
export const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
export const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });

// The one mono face, shared by the home tour and the evidence/meta labels on every page (`--mono` in
// app/themes.css). IBM Plex Mono, so the whole site is one superfamily (Plex Serif, Sans and Mono). It has no
// Arabic glyphs: Arabic pages use --sans for labels (themes.css) and the tour puts --font-sans right after it in
// its mono stack (cine.css).
export const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--cn-mono", display: "swap" });
