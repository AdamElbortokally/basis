import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Serif } from "next/font/google";
import { mono } from "../components/site-fonts.ts";
import { arrow, href, t } from "../lib/i18n.ts";
import { THEME_INIT } from "../lib/theme.ts";
import { LocaleProvider } from "../lib/locale.tsx";
import { Header } from "../components/Header.tsx";
import { resolveFeatures, resolveGroups } from "../data/features.ts";
import "./styles.generated.css";

// With two root layouts (English and Arabic), an address that matches neither gets this frame. It is ONE static
// file (out/404.html) served for every missing address in both languages, so it cannot know the visitor's
// language or path when it is built. Anything that renders from the path (the side menu's language link reads
// usePathname) would render one thing here and another in the browser on /ar/… addresses, and React threw
// hydration error #418. So this frame renders nothing that depends on the path: the message and links come in both
// languages, and the side menu runs in its not-found mode (SideNav `notFound`: no path-based link or "you are here";
// both language links rendered, the pre-paint .nf-ar class shows the right one).
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-serif", display: "swap" });

const NOT_FOUND_LOCALE = `(function(){if(/^\\/ar(\\/|$)/.test(location.pathname)){var d=document.documentElement;d.lang="ar";d.dir="rtl";d.classList.add("nf-ar")}})()`;

/** The main ways out, in both languages (the side menu has the rest). */
const WAYS_OUT = [
  ["/phones/", "Browse the phones"],
  ["/find-my-phone/", "Find my phone"],
  ["/compare/", "Compare"],
  ["/best/", "Best by budget"],
  ["/", "Home"],
] as const;

export const metadata: Metadata = { title: "Not on Basis | Basis", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" dir="ltr" className={`${sans.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint; see lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {/* On an /ar/… address, mark the page Arabic and right-to-left before first paint and put the Arabic
            message first. It only changes <html> attributes and a class (suppressHydrationWarning above), never
            the rendered text, so hydration still matches the static file. */}
        <script dangerouslySetInnerHTML={{ __html: NOT_FOUND_LOCALE }} />
      </head>
      <body>
        <LocaleProvider locale="en">
          <Header
            features={resolveFeatures("en")}
            groups={resolveGroups("en")}
            notFound
            extra={
              <>
                <a className="lang-switch nf-to-ar" href="/ar/" hrefLang="ar" lang="ar">
                  العربية
                </a>
                <a className="lang-switch nf-to-en" href="/" hrefLang="en" lang="en">
                  English
                </a>
              </>
            }
          />
        </LocaleProvider>
        <main id="main" className="nf-main">
          {(["en", "ar"] as const).map((locale) => (
            <section key={locale} className="page-head section-shell" lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
              {locale === "en" ? <p className="eyebrow">404</p> : null}
              {locale === "en" ? <h1>{t(locale, "Not on Basis.")}</h1> : <p className="lede" style={{ font: "500 32px/1.2 var(--serif)", margin: "0 0 12px" }}>{t(locale, "Not on Basis.")}</p>}
              <p className="lede">{t(locale, "That page doesn't exist. Basis only lists phones it has researched.")}</p>
              <p className="nf-links">
                {WAYS_OUT.map(([path, label]) => (
                  <a key={path} className="text-link" href={href(locale, path)}>
                    {t(locale, label)} <span>{arrow(locale)}</span>
                  </a>
                ))}
              </p>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
