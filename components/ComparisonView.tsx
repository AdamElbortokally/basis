// The full question-by-question comparison of two phones. Pure render (no hooks),
// so it is used both by the static /vs/a-vs-b/ pages (data/featured-pairs.ts) (good for search engines)
// and by the live picker on /compare/, which renders it in the browser.
import { ShareButton } from "./ShareButton.tsx";
import { Badge } from "./Evidence.tsx";
import { EvidenceBar } from "./EvidenceBar.tsx";
import { Fingerprint } from "./Fingerprint.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";
import { TermText } from "./Term.tsx";
import { compare } from "../lib/compare.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { basisNote, factorName, groupName, scaleLabel } from "../lib/labels.ts";
import { formatMonth } from "../lib/dates.ts"; // not lib/phones.ts: that would ship the whole catalogue to the browser
import { compareSpecs, type SpecPart } from "../lib/spec-rows.ts";
import { FACTOR_KEYS } from "../lib/types.ts";
import type { PhoneData } from "../lib/types.ts";

/** One phone's cell: each of its own spec rows on a line, named when the row title alone would be unclear. */
function SpecCell({ parts, locale }: { parts: SpecPart[]; locale: Locale }) {
  return (
    <td role="cell">
      {parts.map((x, i) => (
        <div className="spec-part" key={i}>
          {x.label && <small>{t(locale, x.label)}</small>}
          {x.value ?? (x.optional ? t(locale, "Not entered") : <Badge type="Data pending" locale={locale} />)}
        </div>
      ))}
    </td>
  );
}

/** `a` and `b` must already be in the page's language (lib/localize.ts). */
export function ComparisonView({ a, b, locale, headingLevel = 1 }: { a: PhoneData; b: PhoneData; locale: Locale; headingLevel?: 1 | 2 }) {
  const c = compare(a, b, locale);
  const A = a.identity.model;
  const B = b.identity.model;
  const updated = [a.analysisUpdated, b.analysisUpdated].sort().reverse()[0];
  const H = headingLevel === 1 ? "h1" : "h2";
  const wonA = c.questions.filter((q) => q.winner === "a").length;
  const wonB = c.questions.filter((q) => q.winner === "b").length;
  const open = c.questions.length - wonA - wonB;

  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Comparison")}</p>
        <H className="cmp-title">
          {A} <span className="vs">{t(locale, "vs")}</span> {B}
        </H>
        <p className="lede">
          {t(locale, "Answered one question at a time from computed scores. A winner is only named when the gap is at least 0.3 points and both phones have at least 60% of the evidence in. If one phone has a test the other lacks, the winner must also lead on what is known for both.")}
        </p>
        <p className="updated">{t(locale, "Basis analysis updated {date}. Not live data.", { date: formatMonth(updated, locale) })}</p>
      </section>

      <section className="section-shell" aria-label={t(locale, "The two phones")}>
        <div className="duel">
          {[a, b].map((p, i) => {
            const s = i === 0 ? c.sa : c.sb;
            return (
              <article key={p.identity.slug}>
                <PhoneIllustration phone={p} locale={locale} size="small" />
                <h2 style={{ font: "500 30px/1 var(--serif)", letterSpacing: "-1px", margin: "6px 0" }}>
                  <a href={href(locale, `/phones/${p.identity.slug}/`)}>{p.identity.model}</a>
                </h2>
                <p>
                  <Price phone={p} />
                </p>
                <p className="big">
                  {s.overall?.toFixed(1) ?? "—"}{" "}
                  <small style={{ fontSize: 13, color: "var(--muted)" }}>
                    {s.overall === null
                      ? t(locale, "overall pending ({ready} of {total} areas have enough evidence)", { ready: s.areasReady, total: s.areasTotal })
                      : t(locale, "overall")}
                  </small>
                  <small className="scale-note">{scaleLabel(locale)}</small>
                </p>
                <EvidenceBar value={s.coverage} locale={locale} />
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-shell sv-top" aria-label={t(locale, "Five-area fingerprint")}>
        <Fingerprint
          size="lg"
          locale={locale}
          series={[
            { name: A, score: c.sa },
            { name: B, score: c.sb },
          ]}
        />
        <div className="sv-summary">
          <p className="eyebrow">{t(locale, "Areas won")}</p>
          <ul>
            <li className={wonA > wonB ? "lead" : undefined}>
              <b>{wonA}</b> <span>{t(locale, "{phone} wins {n}", { phone: A, n: wonA })}</span>
            </li>
            <li className={wonB > wonA ? "lead" : undefined}>
              <b>{wonB}</b> <span>{t(locale, "{phone} wins {n}", { phone: B, n: wonB })}</span>
            </li>
            <li>
              <b>{open}</b> <span>{t(locale, "{n} tied or not called", { n: open })}</span>
            </li>
          </ul>
        </div>
      </section>

      <div className="section-shell share-row">
        <ShareButton />
      </div>

      <section className="section section-shell" aria-labelledby="questions-title" style={{ marginTop: 40 }}>
        <h2 id="questions-title" className="visually-hidden">
          {t(locale, "Question by question")}
        </h2>
        {c.questions.map((q) => {
          const va = q.a.confident ?? q.a.score;
          const vb = q.b.confident ?? q.b.score;
          const gap = q.a.confident !== null && q.b.confident !== null ? Math.abs(Math.round(q.a.confident * 10) - Math.round(q.b.confident * 10)) / 10 : null;
          const area = groupName(locale, q.id);
          const headline =
            q.winner === "a" || q.winner === "b"
              ? t(locale, "{phone} wins {area} by {gap}", { phone: q.winner === "a" ? A : B, area: locale === "en" ? area.toLowerCase() : area, gap: (gap ?? 0).toFixed(1) })
              : q.winner === "tie"
                ? q.tie?.atTop
                  ? t(locale, "Both at the top of our scale")
                  : t(locale, "Too close to call")
                : q.uneven
                  ? t(locale, "Not tested the same way")
                  : t(locale, "Not enough evidence");
          const decided = q.winner === "a" || q.winner === "b";
          return (
            <article className="q sv-q" key={q.id}>
              <div>
                <p className="sv-question">{q.question}</p>
                <h3 className={`sv-headline${decided ? " win" : " tie"}`}>{headline}</h3>
              </div>
              <div>
                <div
                  className="sv-mirror"
                  role="img"
                  aria-label={t(locale, "{area}: {a} against {b}", {
                    area,
                    a: `${A} ${va === null ? "—" : va.toFixed(1)}${q.a.provisional ? ` (${t(locale, "provisional")})` : ""}`,
                    b: `${B} ${vb === null ? "—" : vb.toFixed(1)}${q.b.provisional ? ` (${t(locale, "provisional")})` : ""}`,
                  })}
                >
                  {([["a", va, q.a], ["b", vb, q.b]] as const).map(([side, v, g]) => (
                    <div key={side} className={`sv-side ${side}${q.winner === side ? " win" : ""}`}>
                      <span className={`sv-val${g.provisional ? " provisional" : ""}`}>{v === null ? "—" : v.toFixed(1)}</span>
                      <span className="sv-bar" aria-hidden="true">
                        <i className={g.provisional ? "prov" : undefined} style={{ width: `${(v ?? 0) * 10}%` }} />
                      </span>
                    </div>
                  ))}
                </div>
                {q.tie && q.tie.rows.length ? (
                  <ul className="tie-values" aria-label={t(locale, "Values compared")}>
                    {q.tie.rows.map((r) => (
                      <li key={r.name}>
                        <b>{r.name}</b>
                        <span>
                          {A}: {r.a}
                        </span>
                        <span>
                          {B}: {r.b}
                        </span>
                        {q.tie!.atTop && r.anchor ? <small>{t(locale, "10/10 at {anchor}", { anchor: r.anchor })}</small> : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {q.uneven ? (
                  <>
                    <p>{q.verdict}</p>
                    <ul className="tie-values" aria-label={t(locale, "Known for both phones")}>
                      {q.uneven.shared.slice(0, 4).map((r) => (
                        <li key={r.name}>
                          <b>{r.name}</b>
                          <span>
                            {A}: {r.a}
                          </span>
                          <span>
                            {B}: {r.b}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <p>{t(locale, "Known for one phone only")}</p>
                    <ul className="tie-values">
                      {q.uneven.only.map((r) => (
                        <li key={r.name}>
                          <b>{r.name}</b>
                          <span>
                            {A}: {r.a ?? t(locale, "Data pending")}
                          </span>
                          <span>
                            {B}: {r.b ?? t(locale, "Data pending")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <details className="sv-why">
                  <summary>{t(locale, "Why?")}</summary>
                  {q.uneven ? null : (
                    <p>
                      <TermText text={q.verdict} locale={locale} />
                    </p>
                  )}
                  <div className="duel">
                    {(["a", "b"] as const).map((side) => {
                      const g = q[side];
                      const name = side === "a" ? A : B;
                      const why = q.edges.filter((e) => e.edge === side).slice(0, 2);
                      const behind = q.edges.filter((e) => e.edge === (side === "a" ? "b" : "a")).slice(0, 1);
                      return (
                        <article key={side} className={q.winner === side ? "win" : ""}>
                          <h4>{name}</h4>
                          <p className={`big${g.provisional ? " provisional" : ""}`}>
                            {g.score?.toFixed(1) ?? "—"}
                            {g.provisional ? <small> {t(locale, "provisional")}</small> : null}
                            {basisNote(locale, g) ? <small> {basisNote(locale, g)}</small> : null}
                          </p>
                          <EvidenceBar value={g.coverage} locale={locale} compact />
                          {why.length || behind.length ? (
                            <ul>
                              {why.map((e) => (
                                <li key={e.name}>
                                  <TermText locale={locale} text={t(locale, "Ahead on {factor}: {value} · the {other}: {otherValue}", { factor: locale === "en" ? e.name.toLowerCase() : e.name, value: side === "a" ? e.a : e.b, other: side === "a" ? B : A, otherValue: side === "a" ? e.b : e.a })} />
                                </li>
                              ))}
                              {behind.map((e) => (
                                <li key={e.name}>
                                  <TermText locale={locale} text={t(locale, "Behind on {factor}: {value} · the {other}: {otherValue}", { factor: locale === "en" ? e.name.toLowerCase() : e.name, value: side === "a" ? e.a : e.b, other: side === "a" ? B : A, otherValue: side === "a" ? e.b : e.a })} />
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </article>
                      );
                    })}
                  </div>
                  {q.gaps.length ? <p className="warnline">{t(locale, "Pending: {gaps}.", { gaps: q.gaps.join(" · ") })}</p> : null}
                </details>
              </div>
            </article>
          );
        })}
      </section>

      <section className="section section-shell" aria-labelledby="choose-title">
        <h2 id="choose-title" className="visually-hidden">
          {t(locale, "Which to choose")}
        </h2>
        <div className="choose">
          <article>
            <h3>{t(locale, "Choose the {phone} if", { phone: A })}</h3>
            <ul>
              {c.chooseA.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </article>
          <article>
            <h3>{t(locale, "Choose the {phone} if", { phone: B })}</h3>
            <ul>
              {c.chooseB.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </article>
          <article>
            <h3>{t(locale, "The main tradeoff")}</h3>
            <p>{c.tradeoff}</p>
          </article>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="factors-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <p className="eyebrow">{t(locale, "Evidence side by side")}</p>
          <h2 id="factors-title">{t(locale, "Every scored factor")}</h2>
        </div>
        <div className="table-wrap pair-table" tabIndex={0} role="region" aria-label={t(locale, "Factor comparison")}>
          <table role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">{t(locale, "Factor")}</th>
                <th scope="col" role="columnheader">{A}</th>
                <th scope="col" role="columnheader">{B}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {FACTOR_KEYS.map((k) => {
                const fa = a.factors[k];
                const fb = b.factors[k];
                return (
                  <tr key={k} role="row">
                    <td role="rowheader">{factorName(locale, k)}</td>
                    {[fa, fb].map((f, i) => (
                      <td key={i} role="cell">
                        {f ? f.value : t(locale, "Not entered")}
                        <small>
                          <Badge type={f?.evidence ?? "Data pending"} locale={locale} />
                        </small>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="specs-title">
        <div className="section-heading" style={{ marginBottom: 24 }}>
          <p className="eyebrow">{t(locale, "Full specifications")}</p>
          <h2 id="specs-title">{t(locale, "The raw inputs")}</h2>
          <p>{t(locale, "Sources for each row are on the individual phone pages.")}</p>
        </div>
        <div className="table-wrap pair-table" tabIndex={0} role="region" aria-label={t(locale, "Full specification comparison")}>
          <table className="spec-table" role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">{t(locale, "Specification")}</th>
                <th scope="col" role="columnheader">{A}</th>
                <th scope="col" role="columnheader">{B}</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {compareSpecs(a, b).map((r) => (
                <tr key={r.title.join()} role="row">
                  <td role="rowheader">
                    {r.title.map((x) => t(locale, x)).join(" · ")}
                    <small>{t(locale, r.group)}</small>
                  </td>
                  <SpecCell parts={r.a} locale={locale} />
                  <SpecCell parts={r.b} locale={locale} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
