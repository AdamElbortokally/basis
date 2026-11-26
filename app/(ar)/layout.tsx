import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";
import type { ReactNode } from "react";
import { SiteShell } from "../../components/SiteShell.tsx";
import { siteShare } from "../../lib/meta.ts";
import { SITE } from "../../lib/site.ts";
import "../styles-ar.generated.css";

// Arabic faces matched to IBM Plex: Plex Sans Arabic for text and Noto Naskh Arabic for headings.
// Both include Latin glyph fallbacks through the CSS stacks, and are self-hosted like the English fonts.
const sans = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = Noto_Naskh_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Basis Phones — التقنية بلغة واضحة", template: "%s | Basis Phones" },
  description: "يشرح Basis ما تتيحه لك مواصفات الهاتف فعلًا، بالأدلة، مع إظهار منطق كل درجة ومصادرها.",
  openGraph: { siteName: SITE.brand, type: "website", locale: "ar_EG", images: siteShare("ar") },
  twitter: { card: "summary_large_image", images: siteShare("ar") },
  // "Install as app": the manifest per language (the Arabic app opens at /ar/, right to left), and the
  // iPhone Home Screen settings. Icons are made by scripts/make-icons.mjs.
  manifest: "/ar/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Basis", statusBarStyle: "default" },
  verification: { google: "aOIeP2i9YgjjCAA17W9nh3iiHBj1oh7mGeK1Gd___AM" },
};

export const viewport: Viewport = { themeColor: "#f5f3ed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <SiteShell locale="ar" fontClass={`${sans.variable} ${serif.variable}`}>
      {children}
    </SiteShell>
  );
}
