import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparePicker } from "../../../components/ComparePicker.tsx";
import { ComparisonView } from "../../../components/ComparisonView.tsx";
import { allPairs, findPair, pairSlug, phones } from "../../../lib/phones.ts";
import { OG_IMAGES } from "../../../lib/site.ts";

export const dynamicParams = false;
export function generateStaticParams() {
  return allPairs().map(([a, b]) => ({ pair: pairSlug(a, b) }));
}

type Props = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pair } = await params;
  const found = findPair(pair);
  if (!found) return {};
  const [a, b] = found;
  const title = `${a.identity.model} vs ${b.identity.model} — which fits you?`;
  const description = `${a.identity.model} vs ${b.identity.model}: photography, video, gaming, battery, productivity, travel and value compared question by question, with sources.`;
  return {
    title,
    description,
    alternates: { canonical: `/compare/${pair}/` },
    openGraph: { title: `${title} | Basis`, description, url: `/compare/${pair}/`, images: OG_IMAGES },
  };
}

export default async function ComparePairPage({ params }: Props) {
  const { pair } = await params;
  const found = findPair(pair);
  if (!found) notFound();
  const [a, b] = found;
  return (
    <>
      <ComparisonView a={a} b={b} />
      <section className="section section-shell" aria-label="Compare other phones">
        <p className="detail-label">Compare a different pair</p>
        <ComparePicker options={phones.map((p) => ({ slug: p.identity.slug, name: p.identity.model }))} a={a.identity.slug} b={b.identity.slug} />
      </section>
    </>
  );
}
