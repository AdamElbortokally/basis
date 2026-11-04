import { DM_Mono } from "next/font/google";

// The one mono face, shared by the home tour and the evidence/meta labels on every page (`--mono` in
// app/themes.css). Downloaded at build time and served from Basis itself; nothing is requested from Google.
export const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--cn-mono", display: "swap" });
