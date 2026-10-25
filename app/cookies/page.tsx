import type { Metadata } from "next";
import { ContactLine, LegalHead } from "../../components/Legal.tsx";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Cookie policy",
  description: "Basis sets no cookies and uses no trackers. The only things saved on your device are your colour theme and currency, and only if you choose them.",
  alternates: { canonical: "/cookies/" },
  openGraph: { title: "Cookie policy | Basis", description: "No cookies, no trackers.", url: "/cookies/", images: OG_IMAGES },
};

export default function Cookies() {
  return (
    <>
      <LegalHead
        eyebrow="Cookie policy"
        title="No cookies. No trackers."
        lede="Basis sets no cookies. The only things it saves on your device are your colour theme and display currency, and only if you choose them."
      />
      <section className="section section-shell">
        <div className="prose">
          <h2>What is stored on your device</h2>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Storage used by Basis">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                  <th scope="col">Purpose</th>
                  <th scope="col">Kept for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>basis-theme</code>
                  </td>
                  <td>Local storage (not a cookie)</td>
                  <td>
                    Remembers the colour theme you picked (Auto, Paper, Navy or Dark). It is saved only when you pick one, and it is never sent to
                    Basis or anyone else.
                  </td>
                  <td>Until you clear this site&rsquo;s data in your browser</td>
                </tr>
                <tr>
                  <td>
                    <code>basis-currency</code>
                  </td>
                  <td>Local storage (not a cookie)</td>
                  <td>
                    Remembers the currency you picked for prices (SAR or EGP). It is saved only when you pick one, removed when you go back to USD, and
                    never sent to Basis or anyone else.
                  </td>
                  <td>Until you clear this site&rsquo;s data in your browser</td>
                </tr>
                <tr>
                  <td>
                    <code>basis-watch</code>
                  </td>
                  <td>Local storage (not a cookie)</td>
                  <td>
                    The prices you chose to watch (phone, store, storage size, price and date), so Basis can show a banner when one drops. Saved only
                    when you press &ldquo;Watch this price&rdquo;, removed when you stop watching, and never sent to Basis or anyone else.
                  </td>
                  <td>Until you stop watching or clear this site&rsquo;s data in your browser</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>What Basis does not use</h2>
          <ul>
            <li>No cookies of any kind, from Basis or anyone else</li>
            <li>No analytics or visitor statistics</li>
            <li>No advertising, retargeting or social-media pixels</li>
            <li>No embedded videos, maps, social posts or other third-party widgets</li>
            <li>No third-party fonts: fonts are served from Basis itself</li>
          </ul>

          <h2>Why there is no cookie banner</h2>
          <p>
            Privacy laws such as the EU&rsquo;s ePrivacy rules require consent before storing information on your device, except where it is
            strictly necessary for something you asked for. Remembering a theme or currency you chose yourself is exactly that. Since Basis uses nothing else,
            there is nothing to consent to and no banner to dismiss.
          </p>

          <h2>Removing it</h2>
          <p>
            Choose Auto (theme) or USD (currency) in the header to remove the saved choice, or clear this site&rsquo;s data in your browser
            settings to delete both.
          </p>

          <h2>Changes</h2>
          <p>
            If Basis ever adds cookies or analytics, this page will be updated first, and anything that needs consent will ask for it before it is
            used. Questions: <ContactLine />.
          </p>
        </div>
      </section>
    </>
  );
}
