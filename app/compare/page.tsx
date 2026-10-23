import type { Metadata } from "next";
import { ComparePicker } from "../../components/ComparePicker.tsx";
import { allPairs, pairSlug, phones } from "../../lib/phones.ts";

export const metadata: Metadata = {
  title: "Compare phones by what changes for you",
  description: "Question-by-question smartphone comparisons — photography, video, gaming, battery, productivity, travel and value — built from computed, sourced scores.",
  alternates: { canonical: "/compare/" },
  openGraph: { title: "Compare phones | Basis", description: "Comparisons built around the questions buyers actually ask.", url: "/compare/" },
};

export default function ComparePage() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Compare</p>
        <h1>Compare by what changes for you.</h1>
        <p className="lede">Not two spec sheets side by side. Each comparison answers one question at a time and says why each phone wins or loses.</p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <ComparePicker options={phones.map((p) => ({ slug: p.identity.slug, name: p.identity.model }))} />
        <p className="detail-label">All {allPairs().length} comparisons</p>
        <ul className="pair-list">
          {allPairs().map(([a, b]) => (
            <li key={pairSlug(a, b)}>
              <a href={`/compare/${pairSlug(a, b)}/`}>
                {a.identity.model} vs {b.identity.model} →
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
