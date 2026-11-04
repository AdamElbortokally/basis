// The full question-by-question comparison of two phones. Pure render (no hooks),
// so it is used both by the static /vs/a-vs-b/ pages (data/featured-pairs.ts) (good for search engines)
// and by the live picker on /compare/, which renders it in the browser.
import { Badge, Meter } from "./Evidence.tsx";
import { PhoneIllustration } from "./PhoneIllustration.tsx";
import { Price } from "./Price.tsx";
import { compare } from "../lib/compare.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { factorName, scaleLabel } from "../lib/labels.ts";
import { formatMonth } from "../lib/phones.ts";
import { FACTOR_KEYS } from "../lib/types.ts";
import type { PhoneData } from "../lib/types.ts";

function specUnion(a: PhoneData, b: PhoneData) {
  const rows: { group: string; label: string; a: string; b: string }[] = [];
  const key = (g: string, l: string) => `${g}|${l}`.toLowerCase();
  const seen = new Map<string, number>();
  for (const r of a.specs) {
    seen.set(key(r.group, r.label), rows.length);
    rows.push({ group: r.group, label: r.label, a: r.value, b: "—" });
  }
  for (const r of b.specs) {
    const i = seen.get(key(r.group, r.label));
    if (i !== undefined) rows[i].b = r.value;
    else rows.push({ group: r.group, label: r.label, a: "—", b: r.value });
  }
  return rows;
}

/** `a` and `b` must already be in the page's language (lib/localize.ts). */
export function ComparisonView({ a, b, locale, headingLevel = 1 }: { a: PhoneData; b: PhoneData; locale: Locale; headingLevel?: 1 | 2 }) {
  const c = compare(a, b, locale);
  const A = a.identity.model;
  const B = b.identity.model;
  const updated = [a.analysisUpdated, b.analysisUpdated].sort().reverse()[0];
  const H = headingLevel === 1 ? "h1" : "h2";

  return (
    <>
      <section className="page-head section-shell">
        <p className="eyebrow">{t(locale, "Comparison")}</p>
        <H className="cmp-title">
          {A} <span className="vs">{t(locale, "vs")}</span> {B}
        </H>
        <p className="lede">
          {t(locale, "Answered one question at a time from computed scores. A winner is only named when the gap is at least 0.3 points and both phones have at least 60% of the evidence in.")}
        </p>
        {c.sameClass ? null : (
          <p className="updated">
            {c.unclassed
              ? t(locale, "At least one of these has no price or measured processor result to place it in a price range, so both are scored against the whole market here.")
              : t(locale, "These two sit in different price ranges, so both are scored against the whole market here. Their own pages rate each one against phones at a similar price, so the numbers there are different.")}
          </p>
        )}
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
                  <small className="scale-note">{scaleLabel(locale, s.inClass)}</small>
                </p>
                <Meter value={s.coverage} locale={locale} />
              </article>
            );
          })}
        </div>
      </section>

      <section className="section section-shell" aria-labelledby="questions-title" style={{ marginTop: 40 }}>
        <h2 id="questions-title" className="visually-hidden">
          {t(locale, "Question by question")}
        </h2>
        {c.questions.map((q) => (
          <article className="q" key={q.id}>
            <div>
              <h3>{q.question}</h3>
              <p className={`winner${q.winner === "tie" || q.winner === "unknown" ? " tie" : ""}`}>
                {q.winner === "a"
                  ? t(locale, "{phone} wins", { phone: A })
                  : q.winner === "b"
                    ? t(locale, "{phone} wins", { phone: B })
                    : q.winner === "tie"
                      ? q.tie?.atTop
                        ? t(locale, "Both at the top of our scale")
                        : t(locale, "Too close to call")
                      : t(locale, "Not enough evidence")}
              </p>
            </div>
            <div>
              <p>{q.verdict}</p>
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
                      </p>
                      <Meter value={g.coverage} locale={locale} />
                      {why.length || behind.length ? (
                        <ul>
                          {why.map((e) => (
                            <li key={e.name}>
                              {t(locale, "Ahead on {factor}:", { factor: locale === "en" ? e.name.toLowerCase() : e.name })} {side === "a" ? e.a : e.b}
                            </li>
                          ))}
                          {behind.map((e) => (
                            <li key={e.name}>
                              {t(locale, "Behind on {factor}:", { factor: locale === "en" ? e.name.toLowerCase() : e.name })} {side === "a" ? e.a : e.b}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              {q.gaps.length ? <p className="warnline">{t(locale, "Pending: {gaps}.", { gaps: q.gaps.join(" · ") })}</p> : null}
            </div>
          </article>
        ))}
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
          <h2 id="factors-title">{t(locale, "Every scored factor.")}</h2>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Factor comparison")}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t(locale, "Factor")}</th>
                <th scope="col">{A}</th>
                <th scope="col">{B}</th>
              </tr>
            </thead>
            <tbody>
              {FACTOR_KEYS.map((k) => {
                const fa = a.factors[k];
                const fb = b.factors[k];
                return (
                  <tr key={k}>
                    <td>{factorName(locale, k)}</td>
                    {[fa, fb].map((f, i) => (
                      <td key={i}>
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
          <h2 id="specs-title">{t(locale, "The raw inputs.")}</h2>
          <p>{t(locale, "Sources for each row are on the individual phone pages.")}</p>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label={t(locale, "Full specification comparison")}>
          <table className="spec-table">
            <thead>
              <tr>
                <th scope="col">{t(locale, "Specification")}</th>
                <th scope="col">{A}</th>
                <th scope="col">{B}</th>
              </tr>
            </thead>
            <tbody>
              {specUnion(a, b).map((r, i) => (
                <tr key={i}>
                  <td>
                    {t(locale, r.label)}
                    <small>{t(locale, r.group)}</small>
                  </td>
                  <td>{r.a}</td>
                  <td>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
