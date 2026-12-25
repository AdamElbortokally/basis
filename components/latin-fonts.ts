import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";

// The English text faces, shared by the English layout and the 404 frame (app/global-not-found.tsx). Declare them
// only here: every next/font call writes its own @font-face stylesheet, and a second copy in the 404 frame was
// loaded by every page. Downloaded at build time and served from Basis itself, so visitors never contact Google Fonts.
export const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
export const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });
