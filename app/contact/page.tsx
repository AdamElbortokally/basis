import type { Metadata } from "next";
import { OG_IMAGES, SITE } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Contact and corrections",
  description: "How to report an error or a better source to Basis.",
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
            <p>A contact address has not been published yet. It will appear here before public launch.</p>
          )}
          <h2>What happens next</h2>
          <p>
            A verified correction updates the factor, its source and date. The score and evidence coverage recalculate automatically, and the
            phone page&rsquo;s &ldquo;analysis updated&rdquo; month changes.
          </p>
        </div>
      </section>
    </>
  );
}
