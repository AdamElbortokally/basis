import type { Metadata } from "next";
import { UpgradeCheck } from "../../components/UpgradeCheck.tsx";
import { matcherPhones } from "../../lib/phones.ts";
import { OG_IMAGES } from "../../lib/site.ts";

export const metadata: Metadata = {
  title: "Upgrade check — what actually changes if you switch phones",
  description:
    "Pick the phone you have and the one you're considering. Basis lists what you gain and what you give up, from sourced evidence only.",
  alternates: { canonical: "/upgrade/" },
  openGraph: { title: "Upgrade check | Basis", description: "What actually changes if you switch phones.", url: "/upgrade/", images: OG_IMAGES },
};

export default function UpgradePage() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Upgrade check</p>
        <h1>Is it actually an upgrade?</h1>
        <p className="lede">
          Start from the phone in your pocket. Basis lists what you would gain and what you would give up — in plain words, from sourced
          evidence only — so a newer phone doesn&rsquo;t get the benefit of the doubt.
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <UpgradeCheck phones={matcherPhones} />
      </section>
    </>
  );
}
