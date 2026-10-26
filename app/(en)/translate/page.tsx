import type { Metadata } from "next";
import { SpecTranslator } from "../../components/SpecTranslator.tsx";
import type { TranslatorStats } from "../../components/SpecTranslator.tsx";
import { counted } from "../../lib/insights.ts";
import { fullName, phones } from "../../lib/phones.ts";
import { FACTORS } from "../../lib/rubrics.ts";
import { OG_IMAGES } from "../../lib/site.ts";
import { findChips } from "../../lib/translate.ts";
import { FACTOR_KEYS } from "../../lib/types.ts";

export const metadata: Metadata = {
  title: "Spec translator — paste any spec sheet, see what it means",
  description:
    "Paste the specs of any phone, even one Basis hasn't reviewed. Basis explains what each figure changes in practice and how it compares with the phones it has analysed.",
  alternates: { canonical: "/translate/" },
  openGraph: { title: "Spec translator | Basis", description: "Paste any spec sheet, see what it means.", url: "/translate/", images: OG_IMAGES },
};

function buildStats(): TranslatorStats {
  const numeric: TranslatorStats["numeric"] = {};
  const levels: TranslatorStats["levels"] = {};
  for (const key of FACTOR_KEYS) {
    const vals = phones.map((p) => counted(p, key)).filter((v) => v !== null);
    if (FACTORS[key].rubric.kind === "numeric") numeric[key] = (vals as number[]).sort((a, b) => a - b);
    else levels[key] = (vals as string[]).reduce<Record<string, number>>((o, v) => ({ ...o, [v]: (o[v] ?? 0) + 1 }), {});
  }
  const chips: TranslatorStats["chips"] = {};
  for (const p of phones) {
    const chipRow = p.specs.find((r) => /chip|processor|platform|soc/i.test(r.label));
    if (!chipRow) continue;
    const gpu = counted(p, "gpu-benchmark");
    const cpu = counted(p, "cpu-benchmark");
    // A row naming two chips (regional variants) can't say which one was measured, so results attach only to single-chip rows.
    const names = findChips(chipRow.value);
    for (const c of names)
      (chips[c] ??= []).push({
        name: fullName(p),
        slug: p.identity.slug,
        gpu: names.length === 1 && typeof gpu === "number" ? gpu : null,
        cpu: names.length === 1 && typeof cpu === "number" ? cpu : null,
      });
  }
  return { numeric, levels, chips, phoneCount: phones.length };
}

export default function TranslatePage() {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Spec translator</p>
        <h1>Paste any spec sheet. See what it means.</h1>
        <p className="lede">
          Works for any phone, even one Basis hasn&rsquo;t analysed. Each figure it recognises is rated on the same rubric as every phone
          on Basis, explained in plain words and placed against the phones Basis has researched.
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <SpecTranslator stats={buildStats()} />
        <p className="fine-print" style={{ maxWidth: 720, marginTop: 28 }}>
          The translator reads only what you paste, and only figures it is confident about; anything it can&rsquo;t read is left out
          rather than guessed. A spec sheet is a manufacturer&rsquo;s list, not a test, so these ratings describe the hardware on paper.
          See the <a className="text-link" href="/methodology/">methodology</a> for every rubric.
        </p>
      </section>
    </>
  );
}
