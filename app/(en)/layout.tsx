import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteShell } from "../../components/SiteShell.tsx";
import { sans, serif } from "../../components/site-fonts.ts";
import { siteShare } from "../../lib/meta.ts";
import { SITE } from "../../lib/site.ts";
import "../styles.generated.css";

// Fonts: declared once in components/site-fonts.ts (shared with the 404 frame, so there is one font stylesheet).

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
