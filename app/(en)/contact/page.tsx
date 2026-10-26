import type { Metadata } from "next";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Contact and corrections",
  description: "How to reach Basis: corrections, better sources and privacy requests.",
  alternates: { canonical: "/contact/" },
  openGraph: { title: "Contact | Basis", description: "Report a correction or a better source.", url: "/contact/", images: OG_IMAGES },
};

export default function Contact() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Contact</p>
        <h1>Found a better source?</h1>
        <p className="lede">Corrections make Basis better. The most useful reports name the phone, the factor and a link to the evidence.</p>
      </section>
      <section className="section section-shell">
        <div className="prose">
          {SITE.contactEmail ? (
            <p>
              Email <a className="text-link" href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
            </p>
          ) : (
            <p>The contact address is being set up and will appear here shortly.</p>
          )}
          <h2>What happens next</h2>
          <p>
            A verified correction updates the factor, its source and date. The score and evidence coverage recalculate automatically, and the
            phone page&rsquo;s &ldquo;analysis updated&rdquo; month changes.
          </p>
          <h2>Who runs Basis</h2>
          <p>
            Basis is run by {SITE.operator.name}, an individual based in {SITE.operator.country}. It is free, independent and not affiliated with any
            phone maker or seller.
          </p>
          <h2>Privacy requests</h2>
          <p>
            To see, correct or delete data about you, use the same address. The <a className="text-link" href="/privacy/">privacy policy</a>{" "}
            explains what little Basis holds.
          </p>
        </div>
      </section>
    </>
  );
}
