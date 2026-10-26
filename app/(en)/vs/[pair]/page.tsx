import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparisonView } from "../../../components/ComparisonView.tsx";
import { FeaturedPairs } from "../../../components/FeaturedPairs.tsx";
import { compare } from "../../../lib/compare.ts";
import { featuredPairs, pairSlug } from "../../../lib/phones.ts";
import { OG_IMAGES } from "../../../lib/site.ts";
import type { PhoneData } from "../../../lib/types.ts";

// Curated pairs only (data/featured-pairs.ts); every other pair runs live on /compare/.
export const dynamicParams = false;
export function generateStaticParams() {
  return featuredPairs().map(([a, b]) => ({ pair: pairSlug(a, b) }));
}

type Props = { params: Promise<{ pair: string }> };
const find = (pair: string) => featuredPairs().find(([a, b]) => pairSlug(a, b) === pair);

/** One line per question, from the same computed verdicts the page shows. */
function summary(a: PhoneData, b: PhoneData) {
  const c = compare(a, b);
  const lines = c.questions.map((q) => {
    const area = q.question.replace(/\?$/, "");
    if (q.winner === "a" || q.winner === "b") return `${area}? ${(q.winner === "a" ? a : b).identity.model}.`;
    return `${area}? ${q.winner === "tie" ? "Too close to call." : "Not enough evidence yet."}`;
  });
  return lines.join(" ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pair } = await params;
  const found = find(pair);
  if (!found) return {};
  const [a, b] = found;
  const title = `${a.identity.model} vs ${b.identity.model}: which is better for you?`;
  const full = `${summary(a, b)} Question-by-question Basis comparison from computed, sourced scores.`;
  const description = full.length > 300 ? `${full.slice(0, 297).replace(/\s+\S*$/, "")}…` : full;
  return {
    title,
    description,
    alternates: { canonical: `/vs/${pair}/` },
    openGraph: { title: `${title} | Basis`, description, url: `/vs/${pair}/`, type: "article", images: OG_IMAGES },
  };
}

export default async function PairPage({ params }: Props) {
  const { pair } = await params;
  const found = find(pair);
  if (!found) notFound();
  const [a, b] = found;
  return (
    <>
      <ComparisonView a={a} b={b} />
      <section className="section section-shell" aria-labelledby="more-title" style={{ paddingBottom: 80 }}>
        <p className="eyebrow">Keep comparing</p>
        <h2 id="more-title">Other comparisons with these phones.</h2>
        <FeaturedPairs only={[a.identity.slug, b.identity.slug]} skip={pair} />
        <p style={{ marginTop: 24 }}>
          <a className="text-link" href={`/compare/?a=${a.identity.slug}`}>
            Compare the {a.identity.model} with any other phone <span>→</span>
          </a>
        </p>
      </section>
    </>
  );
}
