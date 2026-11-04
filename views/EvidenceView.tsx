import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { Meter } from "../components/Evidence.tsx";
import { href, msg, t, type Locale } from "../lib/i18n.ts";
import { factorName, groupName } from "../lib/labels.ts";
import { unlocks } from "../lib/insights.ts";
import { pageMeta } from "../lib/meta.ts";
import { fullName, phones } from "../lib/phones.ts";
import { MIN_COVERAGE, scorePhone } from "../lib/scoring.ts";
import { CATEGORY_IDS, EVIDENCE_TYPES } from "../lib/types.ts";

export const evidenceMeta = (locale: Locale) =>
  pageMeta(locale, "/evidence/");

const BAR_CLASS = {
  "Independent measurement": "lb-measured",
  "Independent report": "lb-report",
  "Official specification": "lb-official",
  "Manufacturer claim": "lb-claim",
  "Confirmed absent": "lb-absent",
  "Data pending": "lb-pending",
} as const;

export function EvidenceView({ locale }: { locale: Locale }) {
  const sep = locale === "ar" ? "، " : ", ";
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  // Every scored factor slot in the five use cases, counted once per phone (endurance appears in two groups but is one test).
  const slots = scored.flatMap(({ s }) => {
    const seen = new Set<string>();
    return CATEGORY_IDS.flatMap((id) => s.groups[id].factors).filter((f) => (seen.has(f.key) ? false : (seen.add(f.key), true)));
  });
  const byType = Object.fromEntries(EVIDENCE_TYPES.map((x) => [x, 0])) as Record<(typeof EVIDENCE_TYPES)[number], number>;
  for (const f of slots) byType[f.counted ? f.entry!.evidence : "Data pending"]++;
  const total = slots.length;
  const share = (n: number) => Math.round((100 * n) / total);
  const withOverall = scored.filter(({ s }) => s.overall !== null).length;
  const areaReady = CATEGORY_IDS.map((id) => ({ id, ready: scored.filter(({ s }) => s.groups[id].confident !== null).length }));
  const wanted = unlocks(phones).slice(0, 8);
  const rows = [...scored].sort((a, b) => a.s.coverage - b.s.coverage);

  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/evidence/"]} />
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Evidence ledger")}</p>
        <h1>{t(locale, "What we know, and what we don't.")}</h1>
        <p className="lede">
          {t(
            locale,
            "Most review sites hide their gaps. This page counts them. Every figure below is computed from the same evidence that builds the scores, and it changes automatically as tests come in.",
          )}
        </p>
      </section>

      <section className="section section-shell" aria-labelledby="mix-title">
        <div className="split">
          <div>
            <h2 id="mix-title">{t(locale, "Where the evidence comes from")}</h2>
            <p className="best-count">{t(locale, "{total} scored facts across {n} phones", { total, n: phones.length })}</p>
          </div>
          <div>
            <div className="ledger-bar" role="img" aria-label={t(locale, "Share of scored facts by evidence type")}>
              {(["Independent measurement", "Independent report", "Official specification", "Confirmed absent", "Manufacturer claim", "Data pending"] as const).map((x) =>
                byType[x] ? <i key={x} className={BAR_CLASS[x]} style={{ width: `${(100 * byType[x]) / total}%` }} title={`${t(locale, x)}: ${byType[x]}`} /> : null,
              )}
            </div>
            <dl className="best-leaders ledger-legend">
              <div>
                <dt>{t(locale, "Independently measured")}</dt>
                <dd>
                  {share(byType["Independent measurement"])}%
                  <small>{t(locale, "{n} lab and review test results", { n: byType["Independent measurement"] })}</small>
                </dd>
              </div>
              <div>
                <dt>{t(locale, "Official specifications")}</dt>
                <dd>
                  {share(byType["Official specification"] + byType["Independent report"] + byType["Confirmed absent"])}%
                  <small>
                    {byType["Independent report"]
                      ? t(locale, "Spec-sheet facts, including {n} sensor sizes named in full reviews", { n: byType["Independent report"] })
                      : t(locale, "Spec-sheet facts")}
                    {byType["Confirmed absent"]
                      ? ` ${t(locale, "and {n} features confirmed absent from the full spec sheet", { n: byType["Confirmed absent"] })}`
                      : ""}
                  </small>
                </dd>
              </div>
              <div>
                <dt>{t(locale, "Manufacturer claims")}</dt>
                <dd>
                  {share(byType["Manufacturer claim"])}%<small>{t(locale, "The brand's word, labelled as a claim")}</small>
                </dd>
              </div>
              <div>
                <dt>{t(locale, "Still missing")}</dt>
                <dd>
                  {share(byType["Data pending"])}%<small>{t(locale, "Left out of scores, never guessed")}</small>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="ready-title">
        <div className="split">
          <div>
            <h2 id="ready-title">{t(locale, "How many phones can be scored")}</h2>
            <p className="best-count">{t(locale, "An area needs {min}% of its evidence before it counts", { min: MIN_COVERAGE })}</p>
          </div>
          <div>
            <p className="ledger-big">
              <b>{withOverall}</b> {t(locale, "of {n} phones have enough evidence for an overall score.", { n: phones.length })}
            </p>
            <dl className="best-leaders">
              {areaReady.map(({ id, ready }) => (
                <div key={id}>
                  <dt>{groupName(locale, id)}</dt>
                  <dd>
                    {t(locale, "{ready} of {n}", { ready, n: phones.length })}
                    <Meter value={Math.round((100 * ready) / phones.length)} label={msg("Phones scored")} locale={locale} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="wanted-title">
        <div className="split">
          <div>
            <h2 id="wanted-title">{t(locale, "Most wanted tests")}</h2>
            <p className="best-count">{t(locale, "The single missing facts that would unlock the most scores")}</p>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Most wanted tests")}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{t(locale, "Missing fact")}</th>
                  <th scope="col">{t(locale, "Pending on")}</th>
                  <th scope="col">{t(locale, "Areas it would unlock")}</th>
                  <th scope="col">{t(locale, "Phones it alone would give an overall score")}</th>
                </tr>
              </thead>
              <tbody>
                {wanted.map((u) => (
                  <tr key={u.key}>
                    <td>{factorName(locale, u.key)}</td>
                    <td className="num">{u.pending === 1 ? t(locale, "{n} phone", { n: 1 }) : t(locale, "{n} phones", { n: u.pending })}</td>
                    <td className="num">{u.areas}</td>
                    <td>{u.overall.length ? u.overall.join(sep) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="perphone-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <h2 id="perphone-title">{t(locale, "Phone by phone")}</h2>
          <p>{t(locale, "Least-evidenced first. Each phone page shows exactly which sources back each score.")}</p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Evidence by phone")}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t(locale, "Phone")}</th>
                <th scope="col">{t(locale, "Evidence coverage")}</th>
                <th scope="col">{t(locale, "Areas scored")}</th>
                <th scope="col">{t(locale, "Still missing")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, s }) => {
                const seen = new Set<string>();
                const missing = CATEGORY_IDS.flatMap((id) => s.groups[id].factors)
                  .filter((f) => !f.counted && !seen.has(f.key) && (seen.add(f.key), true))
                  .map((f) => factorName(locale, f.key));
                return (
                  <tr key={p.identity.slug}>
                    <td>
                      <a href={href(locale, `/phones/${p.identity.slug}/`)}>{fullName(p)}</a>
                    </td>
                    <td>
                      <Meter value={s.coverage} locale={locale} />
                    </td>
                    <td className="num">
                      {t(locale, "{ready} of {n}", { ready: s.areasReady, n: s.areasTotal })}
                    </td>
                    <td>{missing.length ? missing.join(sep) : t(locale, "Nothing — fully evidenced")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="fine-print" style={{ maxWidth: 720 }}>
          {t(
            locale,
            "“Most wanted” re-runs the coverage maths as if one missing fact were found. Coverage never depends on what the figure turns out to be, so nothing is guessed. AI performance is excluded: Basis hasn't adopted a comparable test yet.",
          )}
        </p>
      </section>
    </>
  );
}
