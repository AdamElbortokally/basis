import type { Metadata } from "next";
import { ContactLine, LegalHead, OPERATOR } from "../../components/Legal.tsx";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Basis collects (very little), why, who processes it, how long it is kept and your rights.",
  alternates: { canonical: "/privacy/" },
  openGraph: { title: "Privacy policy | Basis", description: "What Basis collects, why, and your rights.", url: "/privacy/", images: OG_IMAGES },
};

export default function Privacy() {
  const ask = SITE.askBasis;
  return (
    <>
      <LegalHead
        eyebrow="Privacy policy"
        title="Your privacy, in plain words."
        lede="Basis has no accounts, no ads, no analytics and no tracking cookies, and it sells nothing. This page lists everything it does handle."
      />
      <section className="section section-shell">
        <div className="prose">
          <h2>Who is responsible</h2>
          <p>
            Basis is run by {OPERATOR} (&ldquo;we&rdquo;). We decide how the small amount of data described here is used. For any privacy
            question or request, email <ContactLine />.
          </p>

          <h2>What is collected, and why</h2>
          <h3>When you visit any page</h3>
          <p>
            The site is hosted by Vercel Inc. To deliver pages and protect the site from attacks, Vercel&rsquo;s servers process the technical
            details every browser sends: your IP address, browser type, the page requested and the time. We do not use these to identify you,
            and Basis runs no analytics. See{" "}
            <a className="text-link" href="https://vercel.com/legal/privacy-notice">
              Vercel&rsquo;s privacy policy
            </a>
            .
          </p>
          <p>Fonts are served from Basis itself, so loading a page does not contact Google or any other font service.</p>

          <h3>Find My Phone and the &ldquo;describe what you need&rdquo; box</h3>
          <p>What you type or select there is worked out in your own browser. It is never sent to us or anyone else.</p>

          <h3>Your colour theme</h3>
          <p>
            If you pick Paper, Navy or Dark, your browser saves that choice on your device (local storage, named <code>basis-theme</code>) so the
            next page uses it. It never leaves your device. The <a className="text-link" href="/cookies/">cookie policy</a> has the details.
          </p>

          <h3>Your currency</h3>
          <p>
            If you choose to see prices in Saudi riyals or Egyptian pounds, your browser saves that choice on your device (local storage, named{" "}
            <code>basis-currency</code>). It never leaves your device. Prices and exchange rates are built into the pages by Basis ahead of time, so
            showing them does not contact any store or exchange-rate service from your browser.
          </p>

          <h3>Prices you watch</h3>
          <p>
            If you press &ldquo;Watch this price&rdquo; on a phone, your browser saves that phone, store, storage size and price on your device (local
            storage, named <code>basis-watch</code>). Basis compares it with the prices built into the page and shows a banner if the price has
            dropped. Nothing is sent to Basis or anyone else, there is no account or email, and you can stop watching at any time. The daily price
            history Basis keeps is store prices only; it contains nothing about visitors.
          </p>

          {ask ? (
            <>
              <h3>Ask Basis (the AI advisor)</h3>
              <p>Ask Basis only sends anything after you tick the box agreeing to the following.</p>
              <ul>
                <li>
                  <b>Your question</b>, plus earlier questions and answers from the same conversation so it can follow up, goes to our server
                  function (run by Supabase, in Ireland). That function passes it to <b>Groq, Inc. in the United States</b>, whose AI model writes
                  the answer.
                </li>
                <li>
                  <b>We do not store your questions or answers.</b> The conversation disappears when you leave or reload the page. Supabase keeps
                  short-lived technical logs of requests to the function under its own policy. According to{" "}
                  <a className="text-link" href="https://console.groq.com/docs/your-data">
                    Groq&rsquo;s documentation
                  </a>
                  , Groq does not keep request data by default, but may keep logs for up to 30 days to fix faults or investigate abuse.
                </li>
                <li>
                  <b>Fair-use limit.</b> To keep the advisor free and stop abuse, the function turns your IP address and the date into a one-way
                  code (a hash) and saves it with the time of your question. This only counts questions (10 per visitor per hour, 120 a day in
                  total). <b>Each record is deleted after 24 hours.</b>
                </li>
                <li>Please don&rsquo;t include names, contact details or other personal information in questions. Basis doesn&rsquo;t need them.</li>
              </ul>
            </>
          ) : null}

          <h3>If you email us</h3>
          <p>We get your email address and message, and use them only to reply and to make any correction you report. We delete them once they are no longer needed for that.</p>

          <h2>Legal basis</h2>
          <p>
            Hosting and security data is processed because it is necessary to run and protect the site (our legitimate interest).
            {ask ? " Ask Basis questions are processed on the basis of your consent, given by ticking the box, to provide the answer you asked for." : ""}{" "}
            Emails are processed so we can answer you.
          </p>

          <h2>Who else handles data</h2>
          <p>We never sell or rent data, show ads or share data with advertisers. Only these service providers handle it, and only to provide their service:</p>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Service providers">
            <table>
              <thead>
                <tr>
                  <th scope="col">Provider</th>
                  <th scope="col">What for</th>
                  <th scope="col">Where</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <a href="https://vercel.com/legal/privacy-notice">Vercel Inc.</a>
                  </td>
                  <td>Hosting the website</td>
                  <td>United States company; pages are served from its worldwide network</td>
                </tr>
                {ask ? (
                  <>
                    <tr>
                      <td>
                        <a href="https://supabase.com/privacy">Supabase Inc.</a>
                      </td>
                      <td>Running the Ask Basis function and its 24-hour fair-use records</td>
                      <td>Ireland (EU)</td>
                    </tr>
                    <tr>
                      <td>
                        <a href="https://groq.com/privacy-policy">Groq, Inc.</a>
                      </td>
                      <td>The AI model that writes Ask Basis answers</td>
                      <td>United States</td>
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
          <p>
            Some of this data is therefore processed outside your country, including in the United States and the EU, where data protection laws may
            differ from yours. {ask ? "Ticking the Ask Basis box includes agreeing to your question being sent to Groq in the United States." : ""}
          </p>

          <h2>How long it is kept</h2>
          <ul>
            {ask ? <li>Ask Basis questions and answers: not stored by us.</li> : null}
            {ask ? <li>Ask Basis fair-use records (hash and time): 24 hours.</li> : null}
            <li>Hosting and function logs: kept by Vercel{ask ? " and Supabase" : ""} under their own policies.</li>
            <li>Emails: until your message has been dealt with.</li>
            <li>Theme choice: on your device until you clear this site&rsquo;s data.</li>
          </ul>

          <h2>Your rights</h2>
          <p>
            You can ask to see, correct or delete personal data we hold about you, object to its use, or withdraw consent at any time. Email{" "}
            <ContactLine /> and we will reply within one month. Because Basis holds almost nothing linked to a person (the fair-use code cannot be
            traced back to you without your IP address, and is gone within a day), there is often nothing to retrieve, but we will tell you
            either way.
          </p>
          <p>
            You can also complain to a data protection authority. In Egypt, that is the Personal Data Protection Centre. In the EU or UK, it is
            the authority where you live.
          </p>

          <h2>Children</h2>
          <p>Basis is not aimed at children. If you are under 15, ask a parent or guardian before using Ask Basis.</p>

          <h2>Security</h2>
          <p>The whole site uses an encrypted (HTTPS) connection. The best protection is collecting as little as possible, which is how Basis is built.</p>

          <h2>Changes</h2>
          <p>
            If what Basis collects changes, for example if analytics are ever added, this page changes first and the date at the top is updated.
            Anything that legally needs your consent will ask for it before it starts.
          </p>
        </div>
      </section>
    </>
  );
}
