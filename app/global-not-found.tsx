import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import { SiteShell } from "../components/SiteShell.tsx";
import { NotFoundView } from "../views/NotFoundView.tsx";
import "./reference.css";
import "./globals.css";
import "./themes.css";

// With two root layouts (English and Arabic), an address that matches neither needs its own frame.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = { title: "Not on Basis | Basis", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <SiteShell locale="en" fontClass={`${sans.variable} ${serif.variable}`}>
      <NotFoundView locale="en" />
    </SiteShell>
  );
}
