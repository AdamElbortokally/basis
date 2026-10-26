import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import type { ReactNode } from "react";
import { Header } from "../components/Header.tsx";
import { PriceAlerts } from "../components/PriceAlerts.tsx";
import { FOOTER_NAV, LEGAL_NAV, OG_IMAGES, SITE } from "../lib/site.ts";
import { THEME_INIT } from "../lib/theme.ts";
import "./reference.css";
import "./globals.css";
import "./themes.css";

// Downloaded at build time and served from Basis itself, so visitors never contact Google Fonts.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Basis — Technology, translated.", template: "%s | Basis" },
  description: "Basis explains what smartphone hardware actually lets you do — evidence-led, with every score's reasoning and sources visible.",
  openGraph: { siteName: "Basis", type: "website", locale: "en_US", images: OG_IMAGES },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership check (a public token, not a secret). Remove it only if the
  // property is deleted in Search Console; it must stay for the site to remain verified.
  verification: { google: "aOIeP2i9YgjjCAA17W9nh3iiHBj1oh7mGeK1Gd___AM" },
};

export const viewport: Viewport = { themeColor: "#f5f3ed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint; see lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        <PriceAlerts />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <div className="foot-top">
            <div>
              <a className="logo" href="/">
                Basis<span>.</span>
              </a>
              <p className="tagline">{SITE.tagline}</p>
            </div>
            <nav aria-label="Footer navigation">
              {FOOTER_NAV.map((n) => (
                <a key={n.href} href={n.href}>
                  {n.label}
                </a>
              ))}
            </nav>
          </div>
          <p className="disclaimer">{SITE.disclaimer}</p>
          <div className="foot-legal">
            <p>
              &copy; {new Date().getFullYear()} {SITE.operator.name}. Basis is run from {SITE.operator.country} and is not affiliated with any phone
              maker or seller. Phone and brand names belong to their owners.
            </p>
            <nav aria-label="Legal">
              {LEGAL_NAV.map((n) => (
                <a key={n.href} href={n.href}>
                  {n.label}
                </a>
              ))}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
