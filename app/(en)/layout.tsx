import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { SiteShell } from "../../components/SiteShell.tsx";
import { siteShare } from "../../lib/meta.ts";
import { SITE } from "../../lib/site.ts";
import "../reference.css";
import "../globals.css";
import "../themes.css";
import "../score-visuals.css";

// Downloaded at build time and served from Basis itself, so visitors never contact Google Fonts.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Basis Phones — Technology, translated.", template: "%s | Basis Phones" },
  description: "Basis explains what smartphone hardware actually lets you do — evidence-led, with every score's reasoning and sources visible.",
  openGraph: { siteName: SITE.brand, type: "website", locale: "en_US", images: siteShare("en") },
  twitter: { card: "summary_large_image", images: siteShare("en") },
  // Google Search Console ownership check (a public token, not a secret). Remove it only if the
  // property is deleted in Search Console; it must stay for the site to remain verified.
  verification: { google: "aOIeP2i9YgjjCAA17W9nh3iiHBj1oh7mGeK1Gd___AM" },
};

export const viewport: Viewport = { themeColor: "#f5f3ed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell locale="en" fontClass={`${sans.variable} ${serif.variable}`}>
      {children}
    </SiteShell>
  );
}
