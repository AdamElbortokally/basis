import type { Metadata } from "next";
import { Meter } from "../../components/Evidence.tsx";
import { unlocks } from "../../lib/insights.ts";
import { fullName, phones } from "../../lib/phones.ts";
import { GROUPS } from "../../lib/rubrics.ts";
import { MIN_COVERAGE, scorePhone } from "../../lib/scoring.ts";
import { OG_IMAGES } from "../../lib/site.ts";
import { CATEGORY_IDS, EVIDENCE_TYPES } from "../../lib/types.ts";

export const metadata: Metadata = {
  title: "Evidence ledger — what Basis has measured and what it hasn't",
  description:
    "A public account of Basis's evidence: how much is independently measured, how much is a manufacturer's word, what is still missing, and which tests would matter most.",
  alternates: { canonical: "/evidence/" },
  openGraph: { title: "Evidence ledger | Basis", description: "What Basis has measured, and what it hasn't.", url: "/evidence/", images: OG_IMAGES },
};

const BAR_CLASS = {
  "Independent measurement": "lb-measured",
  "Independent report": "lb-report",
  "Official specification": "lb-official",
  "Manufacturer claim": "lb-claim",
  "Data pending": "lb-pending",
} as const;

export default function EvidencePage() {
  const scored = phones.map((p) => ({ p, s: scorePhone(p) }));
  // Every scored factor slot in the five use cases, counted once per phone (endurance appears in two groups but is one test).
  const slots = scored.flatMap(({ s }) => {
    const seen = new Set<string>();
    return CATEGORY_IDS.flatMap((id) => s.groups[id].factors).filter((f) => (seen.has(f.key) ? false : (seen.add(f.key), true)));
  });
  const byType = Object.fromEntries(EVIDENCE_TYPES.map((t) => [t, 0])) as Record<(typeof EVIDENCE_TYPES)[number], number>;
  for (const f of slots) byType[f.counted ? f.entry!.evidence : "Data pending"]++;
  const total = slots.length;
  const share = (n: number) => Math.round((100 * n) / total);
  const withOverall = scored.filter(({ s }) => s.overall !== null).length;
  const areaReady = CATEGORY_IDS.map((id) => ({ id, ready: scored.filter(({ s }) => s.groups[id].confident !== null).length }));
  const wanted = unlocks(phones).slice(0, 8);
  const rows = [...scored].sort((a, b) => a.s.coverage - b.s.coverage);

  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">Evidence ledger</p>
        <h1>What we know, and what we don&rsquo;t.</h1>
        <p className="lede">
          Most review sites hide their gaps. This page counts them. Every figure below is computed from the same evidence that builds the
          scores, and it changes automatically as tests come in.
        </p>
      </section>

      <section className="section section-shell" aria-labelledby="mix-title">
        <div className="split">
          <div>
            <h2 id="mix-title">Where the evidence comes from</h2>
            <p className="best-count">
              {total.toLocaleString("en-US")} scored facts across {phones.length} phones
            </p>
          </div>
          <div>
            <div className="ledger-bar" role="img" aria-label="Share of scored facts by evidence type">
              {(["Independent measurement", "Independent report", "Official specification", "Manufacturer claim", "Data pending"] as const).map((t) =>
                byType[t] ? <i key={t} className={BAR_CLASS[t]} style={{ width: `${(100 * byType[t]) / total}%` }} title={`${t}: ${byType[t]}`} /> : null,
              )}
            </div>
            <dl className="best-leaders ledger-legend">
              <div>
                <dt>Independently measured</dt>
                <dd>
                  {share(byType["Independent measurement"])}%<small>{byType["Independent measurement"]} lab and review test results</small>
                </dd>
              </div>
              <div>
                <dt>Official specifications</dt>
                <dd>
                  {share(byType["Official specification"] + byType["Independent report"])}%
                  <small>Spec-sheet facts{byType["Independent report"] ? `, including ${byType["Independent report"]} sensor sizes named in full reviews` : ""}</small>
                </dd>
              </div>
              <div>
                <dt>Manufacturer claims</dt>
                <dd>
                  {share(byType["Manufacturer claim"])}%<small>The brand&rsquo;s word, labelled as a claim</small>
                </dd>
              </div>
              <div>
                <dt>Still missing</dt>
                <dd>
                  {share(byType["Data pending"])}%<small>Left out of scores, never guessed</small>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="ready-title">
        <div className="split">
          <div>
            <h2 id="ready-title">How many phones can be scored</h2>
            <p className="best-count">An area needs {MIN_COVERAGE}% of its evidence before it counts</p>
          </div>
          <div>
            <p className="ledger-big">
              <b>{withOverall}</b> of {phones.length} phones have enough evidence for an overall score.
            </p>
            <dl className="best-leaders">
              {areaReady.map(({ id, ready }) => (
                <div key={id}>
                  <dt>{GROUPS[id].name}</dt>
                  <dd>
                    {ready} of {phones.length}
                    <Meter value={Math.round((100 * ready) / phones.length)} label="Phones scored" />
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
            <h2 id="wanted-title">Most wanted tests</h2>
            <p className="best-count">The single missing facts that would unlock the most scores</p>
          </div>
          <div className="table-wrap" tabIndex={0} role="region" aria-label="Most wanted tests">
            <table>
              <thead>
                <tr>
                  <th scope="col">Missing fact</th>
                  <th scope="col">Pending on</th>
                  <th scope="col">Areas it would unlock</th>
                  <th scope="col">Phones it alone would give an overall score</th>
                </tr>
              </thead>
              <tbody>
                {wanted.map((u) => (
                  <tr key={u.key}>
                    <td>{u.name}</td>
                    <td className="num">{u.pending} phones</td>
                    <td className="num">{u.areas}</td>
                    <td>{u.overall.length ? u.overall.join(", ") : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="perphone-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <h2 id="perphone-title">Phone by phone</h2>
          <p>Least-evidenced first. Each phone page shows exactly which sources back each score.</p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Evidence by phone">
          <table>
            <thead>
              <tr>
                <th scope="col">Phone</th>
                <th scope="col">Evidence coverage</th>
                <th scope="col">Areas scored</th>
                <th scope="col">Still missing</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, s }) => {
                const seen = new Set<string>();
                const missing = CATEGORY_IDS.flatMap((id) => s.groups[id].factors)
                  .filter((f) => !f.counted && !seen.has(f.key) && (seen.add(f.key), true))
                  .map((f) => f.definition.name);
                return (
                  <tr key={p.identity.slug}>
                    <td>
                      <a href={`/phones/${p.identity.slug}/`}>{fullName(p)}</a>
                    </td>
                    <td>
                      <Meter value={s.coverage} />
                    </td>
                    <td className="num">
                      {s.areasReady} of {s.areasTotal}
                    </td>
                    <td>{missing.length ? missing.join(", ") : "Nothing — fully evidenced"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="fine-print" style={{ maxWidth: 720 }}>
          &ldquo;Most wanted&rdquo; re-runs the coverage maths as if one missing fact were found. Coverage never depends on what the
          figure turns out to be, so nothing is guessed. AI performance is excluded: Basis hasn&rsquo;t adopted a comparable test yet.
        </p>
      </section>
    </>
  );
}
