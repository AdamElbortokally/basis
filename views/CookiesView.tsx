import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { ContactLine, LegalHead, TranslationNote } from "../components/Legal.tsx";
import { msg, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

export const cookiesMeta = (locale: Locale) =>
  pageMeta(locale, "/cookies/");

const ROWS: [string, string, string][] = [
  [
    "basis-theme",
    msg("Remembers the colour theme you picked (Auto, Paper, Navy or Dark). It is saved only when you pick one, and it is never sent to Basis or anyone else."),
    msg("Until you clear this site's data in your browser"),
  ],
  [
    "basis-country",
    msg("Remembers the country you picked for prices (Egypt, Saudi Arabia, the UAE, Kuwait or Qatar); the currency follows from it. It is saved only when you pick one, removed when you go back to Global, and never sent to Basis or anyone else."),
    msg("Until you clear this site's data in your browser"),
  ],
  [
    "basis-watch",
    msg("The prices you chose to watch (phone, store, storage size, price and date), so Basis can show a banner when one drops. Saved only when you press “Watch this price”, removed when you stop watching, and never sent to Basis or anyone else."),
    msg("Until you stop watching or clear this site's data in your browser"),
  ],
  [
    "basis-shortlist",
    msg("The phones you saved to your shortlist (up to 6 phone page names, in the order you saved them). Saved only when you press “Save” on a phone, removed when you press it again, “Remove” or “Clear shortlist”, and never sent to Basis or anyone else."),
    msg("Until you remove them or clear this site's data in your browser"),
  ],
  [
    "Notification permission",
    msg("Only if you allow notifications for a watched price: your browser stores the permission, Basis's small service worker (/sw.js, which only shows the notification) and its push subscription. Remove them with “Stop watching”, or in your browser's site settings."),
    msg("Until you stop watching, or clear this site's data in your browser"),
  ],
  [
    "basis-evidence-watch",
    msg("The independent tests you asked to hear about (phone, which pending tests, and the date you asked), so Basis can show a banner once a result is published. Saved only when you press “Tell me when it's tested”, removed when you dismiss the result or stop watching, and never sent to Basis or anyone else."),
    msg("Until you stop watching or clear this site's data in your browser"),
  ],
  [
    "basis-follow",
    msg("The phones you follow (phone, the latest change you have seen, and the date you followed it), so Basis can show a banner when their scores or evidence change. Saved only when you press “Follow this phone”, removed when you unfollow, and never sent to Basis or anyone else."),
    msg("Until you unfollow or clear this site's data in your browser"),
  ],
];

const NOT_USED = [
  msg("No cookies of any kind, from Basis or anyone else"),
  msg("No analytics or visitor statistics"),
  msg("No advertising, retargeting or social-media pixels"),
  msg("No embedded videos, maps, social posts or other third-party widgets"),
  msg("No third-party fonts: fonts are served from Basis itself"),
];

export function CookiesView({ locale }: { locale: Locale }) {
  const T = (en: string) => t(locale, en);
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/cookies/"]} />
      <LegalHead
        locale={locale}
        eyebrow={T("Cookie policy")}
        title={T("No cookies. No trackers.")}
        lede={T("Basis sets no cookies. The only things it saves on your device are choices you make: your colour theme, your country (and so your currency), your graphics setting for the home page tour, the phones you save to your shortlist, the phones you follow, and any prices or tests you ask it to watch.")}
      />
      <section className="section section-shell">
        <div className="prose">
          <TranslationNote locale={locale} path="/cookies/" />
          <h2>{T("What is stored on your device")}</h2>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={T("Storage used by Basis")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{T("Name")}</th>
                  <th scope="col">{T("Type")}</th>
                  <th scope="col">{T("Purpose")}</th>
                  <th scope="col">{T("Kept for")}</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.filter(([name]) => name !== "Notification permission" || SITE.priceAlerts).map(([name, purpose, kept]) => (
                  <tr key={name}>
                    <td>
                      <code>{name}</code>
                    </td>
                    <td>{T("Local storage (not a cookie)")}</td>
                    <td>{T(purpose)}</td>
                    <td>{T(kept)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>{T("What Basis does not use")}</h2>
          <ul>
            {NOT_USED.map((x) => (
              <li key={x}>{T(x)}</li>
            ))}
          </ul>

          <h2>{T("Why there is no cookie banner")}</h2>
          <p>
            {T(
              "Privacy laws such as the EU's ePrivacy rules require consent before storing information on your device, except where it is strictly necessary for something you asked for. Remembering a theme or country you chose yourself, a phone you saved, or a price or test you asked to watch, is exactly that. Since Basis uses nothing else, there is nothing to consent to and no banner to dismiss.",
            )}
          </p>

          <h2>{T("Removing it")}</h2>
          <p>
            {T(
              "Choose Auto (theme) or Global (country) in the header to remove the saved choice. Press “Stop watching” on a banner, or the watch button again, to remove a watched price or test. Press “Saved” again, or “Remove” or “Clear shortlist” on the shortlist page, to remove saved phones. Clearing this site's data in your browser settings deletes all of it.",
            )}
          </p>

          <h2>{T("Changes")}</h2>
          <p>
            {rich(
              locale,
              "If Basis ever adds cookies or analytics, this page will be updated first, and anything that needs consent will ask for it before it is used. Questions: {contact}.",
              { contact: <ContactLine locale={locale} /> },
            )}
          </p>
        </div>
      </section>
    </>
  );
}
