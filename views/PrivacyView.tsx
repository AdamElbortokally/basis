import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { ContactLine, LegalHead, TranslationNote, operator } from "../components/Legal.tsx";
import { href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { rich } from "../lib/rich.tsx";
import { SITE } from "../lib/site.ts";

export const privacyMeta = (locale: Locale) =>
  pageMeta(locale, "/privacy/");

export function PrivacyView({ locale }: { locale: Locale }) {
  const ask = SITE.askBasis;
  const alerts = SITE.priceAlerts;
  const T = (en: string, vars?: Record<string, string | number>) => t(locale, en, vars);
  const code = (c: string) => <code>{c}</code>;
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/privacy/"]} />
      <LegalHead
        locale={locale}
        eyebrow={T("Privacy policy")}
        title={T("Your privacy, in plain words.")}
        lede={T("Basis has no accounts, no ads, no analytics and no tracking cookies, and it sells nothing. This page lists everything it does handle.")}
      />
      <section className="section section-shell">
        <div className="prose">
          <TranslationNote locale={locale} path="/privacy/" />
          <h2>{T("Who is responsible")}</h2>
          <p>
            {rich(
              locale,
              "Basis is run by {operator} (“we”). We decide how the small amount of data described here is used. For any privacy question or request, email {contact}.",
              { operator: operator(locale), contact: <ContactLine locale={locale} /> },
            )}
          </p>

          <h2>{T("What is collected, and why")}</h2>
          <h3>{T("When you visit any page")}</h3>
          <p>
            {rich(
              locale,
              "The site is hosted by Vercel Inc. To deliver pages and protect the site from attacks, Vercel's servers process the technical details every browser sends: your IP address, browser type, the page requested and the time. We do not use these to identify you, and Basis runs no analytics. See {link}.",
              {
                link: (
                  <a className="text-link" href="https://vercel.com/legal/privacy-notice">
                    {T("Vercel's privacy policy")}
                  </a>
                ),
              },
            )}
          </p>
          <p>{T("Fonts are served from Basis itself, so loading a page does not contact Google or any other font service.")}</p>

          <h3>{T("Find My Phone and the “describe what you need” box")}</h3>
          <p>{T("What you type or select there is worked out in your own browser. It is never sent to us or anyone else.")}</p>

          <h3>{T("Your colour theme")}</h3>
          <p>
            {rich(
              locale,
              "If you pick Paper, Navy or Dark, your browser saves that choice on your device (local storage, named {name}) so the next page uses it. It never leaves your device. The {cookies} has the details.",
              {
                name: code("basis-theme"),
                cookies: (
                  <a className="text-link" href={href(locale, "/cookies/")}>
                    {T("cookie policy")}
                  </a>
                ),
              },
            )}
          </p>

          <h3>{T("Your country")}</h3>
          <p>
            {rich(
              locale,
              "If you pick a country to see prices for, your browser saves that choice on your device (local storage, named {name}), and the currency follows from it. Basis never works out your country from your network address, language or time zone. The choice never leaves your device. Prices and exchange rates are built into the pages by Basis ahead of time, so showing them does not contact any store or exchange-rate service from your browser.",
              { name: code("basis-country") },
            )}
          </p>

          <h3>{T("Your graphics")}</h3>
          <p>
            {T(
              "The home page has a 3D scroll tour. It draws everything in your browser with fonts and code that Basis serves itself, so it contacts no other service, and it stores nothing: it only adjusts its sharpness to your device while you are on the page.",
            )}
          </p>

          <h3>{T("Your shortlist")}</h3>
          <p>
            {rich(
              locale,
              "If you press “Save” on a phone, your browser saves that phone's page name (a short address slug) on your device (local storage, named {name}), up to 6 phones in the order you saved them. The shortlist page reads it in your browser to show those phones, and the comparison links it builds carry only the phone names in the address. Nothing is sent to Basis or anyone else and there is no account. Press the button again, “Remove” or “Clear shortlist” to delete phones; when none are left the saved entry is deleted. The “Show me the proof” switch on phone pages stores nothing.",
              { name: code("basis-shortlist") },
            )}
          </p>

          <h3>{T("Prices you watch")}</h3>
          <p>
            {rich(
              locale,
              "If you press “Watch this price” on a phone, your browser saves that phone, store, storage size and price on your device (local storage, named {name}). Basis compares it with the prices built into the page and shows a banner if the price has dropped. On its own that sends nothing anywhere and there is no account; you can stop watching at any time. The daily price history Basis keeps is store prices only; it contains nothing about visitors.",
              { name: code("basis-watch") },
            )}
          </p>

          {alerts ? (
            <>
            <h3>{T("Price-drop notifications")}</h3>
            <p>
              {T(
                "Where notifications are offered, “Watch this price” first asks whether you also want a notification when the price drops. Only if you tick the box and allow notifications in your browser, Basis stores on its server (Supabase) your browser's notification address and keys (issued by your browser's push service, such as Google, Mozilla, Apple or Microsoft), the phone, store page, storage size and price you watch, the phone's name, and your page language. It stores no name, email address or phone number. Once a day Basis compares each watched price with the store price it has just recorded and, if it has fallen, sends the notification through your browser's push service, which therefore sees that a notification was sent to your browser. After a notification, the price to beat is lowered to the new price. The record is deleted when you stop watching (and your browser is unsubscribed if it was your last watched price), when your browser reports that its notification address no longer exists, or after 12 months. To limit abuse, a one-way scrambled form of your network address is kept for 24 hours, as for Ask Basis. You can also withdraw the permission in your browser's site settings at any time.",
              )}
            </p>
            </>
          ) : null}

          <h3>{T("Tests you watch")}</h3>
          <p>
            {rich(
              locale,
              "If you press “Tell me when it's tested” on a phone, your browser saves that phone, the independent tests it is still waiting for and the date you pressed it, on your device (local storage, named {name}). While you watch something, pages download a public list of published test results from Basis ({file}) and compare it with your list on your device. That download is an ordinary file request, the same for every visitor, and carries nothing about what you watch. Nothing is sent to Basis or anyone else and there is no account or email. Pressing “Got it” on a result, “Stop watching”, or the button again removes it; when nothing is left, the saved entry is deleted.",
              { name: code("basis-evidence-watch"), file: code("/data/evidence.json") },
            )}
          </p>

          <h3>{T("Phones you follow")}</h3>
          <p>
            {rich(
              locale,
              "If you press “Follow this phone”, your browser saves that phone, the latest change you have seen and the date you pressed it, on your device (local storage, named {name}). While you follow a phone, pages download a public list of each phone's latest score and evidence changes from Basis ({file}) and compare it with your list on your device. That download is an ordinary file request, the same for every visitor, and carries nothing about what you follow. Nothing is sent to Basis or anyone else and there is no account or email. “Got it” marks the change as seen; “Unfollow” or the button again removes the phone; when nothing is left, the saved entry is deleted.",
              { name: code("basis-follow"), file: code("/data/follow.json") },
            )}
          </p>

          <h3>{T("Installing Basis as an app")}</h3>
          <p>{T("If you install Basis from the menu, or add it to your Home Screen, your device adds an icon that opens the same pages without the browser's address bar. Basis stores nothing for it and learns nothing about who installed it. On iPhone the Home Screen app keeps its own saved settings, so prices you watch and phones you follow in Safari are not carried into it. Remove it like any other app.")}</p>

          <h3>{T("Your language")}</h3>
          <p>{T("Basis is available in English and Arabic. The language is part of the page address (/ar/ for Arabic); nothing is saved to remember it.")}</p>

          {ask ? (
            <>
              <h3>{T("Ask Basis (the AI advisor)")}</h3>
              <p>{T("Ask Basis only sends anything after you tick the box agreeing to the following.")}</p>
              <ul>
                <li>
                  {rich(
                    locale,
                    "{q}, plus earlier questions and answers from the same conversation so it can follow up, goes to our server function (run by Supabase, in Ireland). That function passes it to {groq}, whose AI model writes the answer.",
                    { q: <b>{T("Your question")}</b>, groq: <b>{T("Groq, Inc. in the United States")}</b> },
                  )}
                </li>
                <li>
                  {rich(
                    locale,
                    "{b} The conversation disappears when you leave or reload the page. Supabase keeps short-lived technical logs of requests to the function under its own policy. According to {docs}, Groq does not keep request data by default, but may keep logs for up to 30 days to fix faults or investigate abuse.",
                    {
                      b: <b>{T("We do not store your questions or answers.")}</b>,
                      docs: (
                        <a className="text-link" href="https://console.groq.com/docs/your-data">
                          {T("Groq's documentation")}
                        </a>
                      ),
                    },
                  )}
                </li>
                <li>
                  {rich(
                    locale,
                    "{b} To keep the advisor free and stop abuse, the function turns your IP address and the date into a one-way code (a hash) and saves it with the time of your question. This only counts questions (10 per visitor per hour, 120 a day in total). {d}",
                    { b: <b>{T("Fair-use limit.")}</b>, d: <b>{T("Each record is deleted after 24 hours.")}</b> },
                  )}
                </li>
                <li>{T("Please don't include names, contact details or other personal information in questions. Basis doesn't need them.")}</li>
              </ul>
            </>
          ) : null}

          <h3>{T("If you email us")}</h3>
          <p>
            {T(
              "We get your email address and message, and use them only to reply and to make any correction you report. We delete them once they are no longer needed for that.",
            )}
          </p>

          <h2>{T("Legal basis")}</h2>
          <p>
            {T("Hosting and security data is processed because it is necessary to run and protect the site (our legitimate interest).")}
            {ask ? ` ${T("Ask Basis questions are processed on the basis of your consent, given by ticking the box, to provide the answer you asked for.")}` : ""}{" "}
            {T("Emails are processed so we can answer you.")}
          </p>

          <h2>{T("Who else handles data")}</h2>
          <p>{T("We never sell or rent data, show ads or share data with advertisers. Only these service providers handle it, and only to provide their service:")}</p>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={T("Service providers")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{T("Provider")}</th>
                  <th scope="col">{T("What for")}</th>
                  <th scope="col">{T("Where")}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <a href="https://vercel.com/legal/privacy-notice">Vercel Inc.</a>
                  </td>
                  <td>{T("Hosting the website")}</td>
                  <td>{T("United States company; pages are served from its worldwide network")}</td>
                </tr>
                {alerts ? (
                  <>
                    <tr>
                      <td>
                        <a href="https://supabase.com/privacy">Supabase Inc.</a>
                      </td>
                      <td>{T("Storing the notification address and watched price for price-drop notifications, and 24-hour fair-use records")}</td>
                      <td>{T("Ireland (EU)")}</td>
                    </tr>
                    <tr>
                      <td>{T("Your browser's push service (Google, Mozilla, Apple or Microsoft)")}</td>
                      <td>{T("Delivering the notification to your browser")}</td>
                      <td>{T("Depends on your browser")}</td>
                    </tr>
                  </>
                ) : null}
                {ask ? (
                  <>
                    <tr>
                      <td>
                        <a href="https://supabase.com/privacy">Supabase Inc.</a>
                      </td>
                      <td>{T("Running the Ask Basis function and its 24-hour fair-use records")}</td>
                      <td>{T("Ireland (EU)")}</td>
                    </tr>
                    <tr>
                      <td>
                        <a href="https://groq.com/privacy-policy">Groq, Inc.</a>
                      </td>
                      <td>{T("The AI model that writes Ask Basis answers")}</td>
                      <td>{T("United States")}</td>
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
          <p>
            {T(
              "Some of this data is therefore processed outside your country, including in the United States and the EU, where data protection laws may differ from yours.",
            )}{" "}
            {ask ? T("Ticking the Ask Basis box includes agreeing to your question being sent to Groq in the United States.") : ""}
          </p>

          <h2>{T("How long it is kept")}</h2>
          <ul>
            {ask ? <li>{T("Ask Basis questions and answers: not stored by us.")}</li> : null}
            {ask ? <li>{T("Ask Basis fair-use records (hash and time): 24 hours.")}</li> : null}
            <li>{ask ? T("Hosting and function logs: kept by Vercel and Supabase under their own policies.") : T("Hosting and function logs: kept by Vercel under their own policies.")}</li>
            {alerts ? <li>{T("Price-drop notification records: until you stop watching, or 12 months.")}</li> : null}
            {alerts ? <li>{T("Price-drop notification fair-use records (hash and time): 24 hours.")}</li> : null}
            <li>{T("Emails: until your message has been dealt with.")}</li>
            <li>{T("Theme choice: on your device until you clear this site's data.")}</li>
          </ul>

          <h2>{T("Your rights")}</h2>
          <p>
            {rich(
              locale,
              "You can ask to see, correct or delete personal data we hold about you, object to its use, or withdraw consent at any time. Email {contact} and we will reply within one month. Because Basis holds almost nothing linked to a person (the fair-use code cannot be traced back to you without your IP address, and is gone within a day), there is often nothing to retrieve, but we will tell you either way.",
              { contact: <ContactLine locale={locale} /> },
            )}
          </p>
          <p>
            {T(
              "You can also complain to a data protection authority. In Egypt, that is the Personal Data Protection Centre. In the EU or UK, it is the authority where you live.",
            )}
          </p>

          <h2>{T("Children")}</h2>
          <p>{T("Basis is not aimed at children. If you are under 18, ask a parent or guardian before using Ask Basis.")}</p>

          <h2>{T("Security")}</h2>
          <p>{T("The whole site uses an encrypted (HTTPS) connection. The best protection is collecting as little as possible, which is how Basis is built.")}</p>

          <h2>{T("Changes")}</h2>
          <p>
            {T(
              "If what Basis collects changes, for example if analytics are ever added, this page changes first and the date at the top is updated. Anything that legally needs your consent will ask for it before it starts.",
            )}
          </p>
        </div>
      </section>
    </>
  );
}
