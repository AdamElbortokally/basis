import type { Metadata } from "next";
import { PhoneLibrary } from "../../components/PhoneLibrary.tsx";
import { matcherPhones } from "../../lib/phones.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Phone library — every phone Basis has analysed",
  description: "Browse researched smartphones by brand, price tier and best use case, with computed scores and evidence coverage for each.",
  alternates: { canonical: "/phones/" },
  openGraph: { title: "Phone library | Basis", description: "Researched smartphones with computed scores and visible evidence coverage.", url: "/phones/", images: OG_IMAGES },
};

export default function PhonesPage() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Phone library</p>
        <h1>Fewer phones, properly researched.</h1>
        <p className="lede">
          Only verifiably released phones are listed. Each one shows its computed overall read and how much of it rests on verified
          evidence.
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }} aria-labelledby="library-title">
        <h2 id="library-title" className="visually-hidden">
          All phones
        </h2>
        <PhoneLibrary phones={matcherPhones} />
      </section>
    </>
  );
}
