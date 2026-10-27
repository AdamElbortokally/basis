import { SpecTranslator } from "../components/SpecTranslator.tsx";
import type { TranslatorStats } from "../components/SpecTranslator.tsx";
import { counted } from "../lib/insights.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, phones } from "../lib/phones.ts";
import { rich } from "../lib/rich.tsx";
import { FACTORS } from "../lib/rubrics.ts";
import { findChips } from "../lib/translate.ts";
import { FACTOR_KEYS } from "../lib/types.ts";

export const translateMeta = (locale: Locale) =>
  pageMeta(locale, "/translate/", {
    title: "Spec translator — paste any spec sheet, see what it means",
    description:
      "Paste the specs of any phone, even one Basis hasn't reviewed. Basis explains what each figure changes in practice and how it compares with the phones it has analysed.",
    ogTitle: "Spec translator | Basis",
    ogDescription: "Paste any spec sheet, see what it means.",
  });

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

export function TranslateView({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Spec translator")}</p>
        <h1>{t(locale, "Paste any spec sheet. See what it means.")}</h1>
        <p className="lede">
          {t(
            locale,
            "Works for any phone, even one Basis hasn't analysed. Each figure it recognises is rated on the same rubric as every phone on Basis, explained in plain words and placed against the phones Basis has researched.",
          )}
        </p>
      </section>
      <section className="section-shell" style={{ paddingBottom: 80 }}>
        <SpecTranslator stats={buildStats()} />
        <p className="fine-print" style={{ maxWidth: 720, marginTop: 28 }}>
          {rich(
            locale,
            "The translator reads only what you paste, and only figures it is confident about; anything it can't read is left out rather than guessed. A spec sheet is a manufacturer's list, not a test, so these ratings describe the hardware on paper. See the {link} for every rubric.",
            {
              link: (
                <a className="text-link" href={href(locale, "/methodology/")}>
                  {t(locale, "methodology")}
                </a>
              ),
            },
          )}
        </p>
      </section>
    </>
  );
}
