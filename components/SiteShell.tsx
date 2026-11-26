import type { ReactNode } from "react";
import { LOCALE_META, href, t, type Locale } from "../lib/i18n.ts";
import { LocaleProvider } from "../lib/locale.tsx";
import { FOOTER_NAV, LEGAL_NAV, SITE } from "../lib/site.ts";
import { PAGE_TRANSITION_INIT } from "../lib/page-transition.ts";
import { THEME_INIT } from "../lib/theme.ts";
import { INSTALL_INIT } from "../lib/install-init.ts";
import { Header } from "./Header.tsx";
import { resolveFeatures, resolveGroups } from "../data/features.ts";
import { mono } from "./site-fonts.ts";
import { ShareButton } from "./ShareButton.tsx";
import { PriceAlerts } from "./PriceAlerts.tsx";
import { TestAlerts } from "./TestAlerts.tsx";
import { FollowAlerts } from "./FollowAlerts.tsx";

/** The document frame shared by the English and Arabic root layouts. */
export function SiteShell({ locale, fontClass, children }: { locale: Locale; fontClass: string; children: ReactNode }) {
  const meta = LOCALE_META[locale];
  return (
    <html lang={meta.lang} dir={meta.dir} className={`${fontClass} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint; see lib/theme.ts */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {/* Skips the page transition for Lite, reduced motion and language switches; see lib/page-transition.ts */}
        <script dangerouslySetInnerHTML={{ __html: PAGE_TRANSITION_INIT }} />
        {/* Keeps the browser's "install as app" offer for the menu button; see lib/install.ts */}
        <script dangerouslySetInnerHTML={{ __html: INSTALL_INIT }} />
      </head>
      <body>
        <LocaleProvider locale={locale}>
          <a className="skip-link" href="#main">
            {t(locale, "Skip to content")}
          </a>
          <Header features={resolveFeatures(locale)} groups={resolveGroups(locale)} />
          <PriceAlerts />
          <TestAlerts />
          <FollowAlerts />
          <main id="main">{children}</main>
          <footer className="site-footer">
            <div className="foot-top">
              <div>
                <a className="logo" href={href(locale, "/")}>
                  Basis<span>.</span>
                </a>
                <p className="tagline">{t(locale, SITE.tagline)}</p>
              </div>
              <nav aria-label={t(locale, "Footer navigation")}>
                {FOOTER_NAV.map((n) => (
                  <a key={n.href} href={href(locale, n.href)}>
                    {t(locale, n.label)}
                  </a>
                ))}
              </nav>
            </div>
            <div className="foot-share">
              <ShareButton variant="footer" />
            </div>
            <p className="disclaimer">{t(locale, SITE.disclaimer)}</p>
            <div className="foot-legal">
              <p>
                {t(locale, "© {year} {name}. Basis is run from {country} and is not affiliated with any phone maker or seller. Phone and brand names belong to their owners.", {
                  year: String(new Date().getFullYear()),
                  name: SITE.operator.name,
                  country: t(locale, SITE.operator.country),
                })}
              </p>
              <nav aria-label={t(locale, "Legal")}>
                {LEGAL_NAV.map((n) => (
                  <a key={n.href} href={href(locale, n.href)}>
                    {t(locale, n.label)}
                  </a>
                ))}
              </nav>
            </div>
          </footer>
        </LocaleProvider>
      </body>
    </html>
  );
}
