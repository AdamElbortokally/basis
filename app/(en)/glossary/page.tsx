import type { Metadata } from "next";
import { glossary } from "../../data/glossary.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Glossary — smartphone terms, translated",
  description: "LTPO, OIS, periscope, vapor chamber, UFS, LPDDR, SoC, ISP, ProRes, HDR, OLED and more: short definitions and why each one matters to you.",
  alternates: { canonical: "/glossary/" },
  openGraph: { title: "Glossary | Basis", description: "Smartphone terms with a definition and why you should care.", url: "/glossary/", images: OG_IMAGES },
};

export default function Glossary() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Glossary</p>
        <h1>Terms, translated.</h1>
        <p className="lede">Each term has a short definition and the practical reason it matters. Across the site, these terms open as tooltips when you tap them.</p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <div className="glossary-list">
          {glossary.map((g) => (
            <article key={g.id} id={g.id}>
              <h2>
                {g.term}
                {g.full ? <small>{g.full}</small> : null}
              </h2>
              <p>{g.definition}</p>
              <p>
                <b>Why you care</b>
                {g.whyYouCare}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
