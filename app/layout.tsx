import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Header } from "../components/Header.tsx";
import { FOOTER_NAV, OG_IMAGES, SITE } from "../lib/site.ts";
import { THEME_INIT } from "../lib/theme.ts";
import "./reference.css";
import "./globals.css";
import "./themes.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Basis — Technology, translated.", template: "%s | Basis" },
  description: "Basis explains what smartphone hardware actually lets you do — evidence-led, with every score's reasoning and sources visible.",
  openGraph: { siteName: "Basis", type: "website", locale: "en_US", images: OG_IMAGES },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f5f3ed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint; see lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Serif:ital,wght@0,400;0,500;0,600;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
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
        </footer>
      </body>
    </html>
  );
}
