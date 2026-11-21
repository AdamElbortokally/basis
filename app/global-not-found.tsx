import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import { mono } from "../components/site-fonts.ts";
import { arrow, href, t } from "../lib/i18n.ts";
import { THEME_INIT } from "../lib/theme.ts";
import "./styles.generated.css";

// With two root layouts (English and Arabic), an address that matches neither gets this frame. It is ONE static
// file (out/404.html) served for every missing address in both languages, so it cannot know the visitor's
// language or path when it is built. Anything that renders from the path (the side menu's language link reads
// usePathname) would render one thing here and another in the browser on /ar/… addresses, and React threw
// hydration error #418. So this frame renders nothing that depends on the path: no side menu, and the message
// and links in both languages. Client components are left out on purpose.
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = { title: "Not on Basis | Basis", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint; see lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>
        <header className="site-header">
          <a className="logo" href="/" aria-label={t("en", "Basis home")}>
            Basis<span>.</span>
          </a>
          <a className="lang-switch" href="/ar/" hrefLang="ar" lang="ar">
            العربية
          </a>
        </header>
        <main id="main">
          {(["en", "ar"] as const).map((locale) => (
            <section key={locale} className="page-head section-shell" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
              {locale === "en" ? <p className="eyebrow">404</p> : null}
              {locale === "en" ? <h1>{t(locale, "Not on Basis.")}</h1> : <p className="lede" style={{ font: "500 32px/1.2 var(--serif)", margin: "0 0 12px" }}>{t(locale, "Not on Basis.")}</p>}
              <p className="lede">{t(locale, "That page doesn't exist. Basis only lists phones it has researched.")}</p>
              <p style={{ marginTop: 20 }}>
                <a className="text-link" href={href(locale, "/phones/")}>
                  {t(locale, "Browse the phones")} <span>{arrow(locale)}</span>
                </a>
                {"  "}
                <a className="text-link" href={href(locale, "/")} style={{ marginInlineStart: 20 }}>
                  {t(locale, "Home")} <span>{arrow(locale)}</span>
                </a>
              </p>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
