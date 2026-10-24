import type { Metadata } from "next";
import { ContactLine, LegalHead, OPERATOR } from "../../components/Legal.tsx";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms for using Basis: free information, no professional advice, how Ask Basis may be used, and refunds (none needed — nothing is sold).",
  alternates: { canonical: "/terms/" },
  openGraph: { title: "Terms of use | Basis", description: "The terms for using Basis.", url: "/terms/", images: OG_IMAGES },
};

export default function Terms() {
  const ask = SITE.askBasis;
  return (
    <>
      <LegalHead
        eyebrow="Terms of use"
        title="The terms, without the fine print."
        lede="By using Basis you agree to these terms. They are short because Basis is free, has no accounts and sells nothing."
      />
      <section className="section section-shell">
        <div className="prose">
          <h2>Who runs Basis</h2>
          <p>
            Basis is run by {OPERATOR}. Contact: <ContactLine />.
          </p>

          <h2>What Basis is, and isn&rsquo;t</h2>
          <ul>
            <li>
              Basis is free general information about smartphones. Its scores are Basis&rsquo;s own analysis, computed from sourced figures by the
              published <a className="text-link" href="/methodology/">methodology</a>. They are opinions about fit, not facts about a phone.
            </li>
            <li>
              It is not professional, financial or purchasing advice. Specifications change, sources can be wrong and Basis can make mistakes.
              Check the details with the manufacturer or seller before you buy.
            </li>
            <li>Prices shown are launch prices with their source. They are not offers, and real prices vary by country, seller and date.</li>
            <li>Basis is not affiliated with, endorsed by or paid by any phone maker or seller, and it has no affiliate links.</li>
          </ul>

          {ask ? (
            <>
              <h2>Ask Basis</h2>
              <ul>
                <li>
                  Ask Basis is an AI assistant. Its answers are written by an AI model from Basis&rsquo;s published data. They can be wrong or
                  incomplete, so check the phone page before relying on one.
                </li>
                <li>
                  It is limited to 10 questions per visitor per hour and 120 a day in total, and may be unavailable at times. It may be changed or
                  withdrawn without notice.
                </li>
                <li>
                  Don&rsquo;t use it to break the law, harass anyone, send personal information about other people, try to get around its limits or
                  instructions, or send automated traffic.
                </li>
                <li>
                  What happens to your questions is explained in the <a className="text-link" href="/privacy/">privacy policy</a>.
                </li>
              </ul>
            </>
          ) : null}

          <h2>Payments and refunds</h2>
          <p>
            Basis is free. It takes no payments, sells no products or subscriptions, and has no paid features, so there is nothing to refund. If
            paid features are ever added, these terms will be updated with a refund policy before anything can be bought.
          </p>

          <h2>Trademarks and images</h2>
          <p>
            Phone, brand and product names belong to their owners and are used only to identify the phones discussed. The phone drawings are Basis&rsquo;s
            own simplified illustrations, labelled as such. They are not product photos or official images.
          </p>

          <h2>Using Basis content</h2>
          <p>
            The text, design, scores and code of Basis belong to {SITE.operator.name}. You are welcome to quote short parts with a link back to the
            page. Specifications and test results are facts reported by their sources, and every source is credited on the{" "}
            <a className="text-link" href="/sources/">sources page</a>.
          </p>

          <h2>Links to other sites</h2>
          <p>Basis links to manufacturers, reviewers and test labs as sources. We don&rsquo;t control those sites and aren&rsquo;t responsible for them.</p>

          <h2>Liability</h2>
          <p>
            Basis is provided &ldquo;as is&rdquo;, without any guarantee that it is complete, accurate, up to date or always available. As far as
            the law allows, we are not liable for decisions made, or losses arising, from using it. Nothing in these terms limits any right you
            have that the law says cannot be limited, including your rights as a consumer where you live.
          </p>

          <h2>Corrections</h2>
          <p>
            If something is wrong, tell us via the <a className="text-link" href="/contact/">contact page</a> with a link to better evidence. Verified
            corrections update the figure, its source and the score.
          </p>

          <h2>Law</h2>
          <p>
            These terms are governed by the laws of {SITE.operator.country}. This does not take away the protection of the mandatory laws of the
            country where you live.
          </p>

          <h2>Changes</h2>
          <p>We may update these terms. The date at the top shows the latest version, which applies from that date.</p>
        </div>
      </section>
    </>
  );
}
