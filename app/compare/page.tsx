import type { Metadata } from "next";
import { FeaturedPairs } from "../../components/FeaturedPairs.tsx";
import { LiveCompare } from "../../components/LiveCompare.tsx";
import { phones } from "../../lib/phones.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Compare phones by what changes for you",
  description: "Question-by-question smartphone comparisons — photography, video, gaming, battery, productivity, travel and value — built from computed, sourced scores.",
  alternates: { canonical: "/compare/" },
  openGraph: { title: "Compare phones | Basis", description: "Comparisons built around the questions buyers actually ask.", url: "/compare/", images: OG_IMAGES },
};

export default function ComparePage() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Compare</p>
        <h1>Compare by what changes for you.</h1>
        <p className="lede">Choose any two phones below. Not two spec sheets side by side. Each comparison answers one question at a time and says why each phone wins or loses.</p>
      </section>
      <section className="section-shell">
        <p className="detail-label">Pick any two phones — the comparison updates as you choose</p>
      </section>
      <LiveCompare phones={phones} />
      <section className="section section-shell" aria-labelledby="popular-title" style={{ paddingBottom: 80 }}>
        <p className="eyebrow">Popular comparisons</p>
        <h2 id="popular-title">The pairs buyers weigh up most.</h2>
        <FeaturedPairs />
      </section>
    </>
  );
}
