import type { GroupScore } from "../lib/scoring.ts";
import { formatDate } from "../lib/phones.ts";
import { Badge, Meter } from "./Evidence.tsx";
import { Tip } from "./Tip.tsx";

export function ScoreNumber({ group, align }: { group: GroupScore; align?: "left" | "right" }) {
  return (
    <Tip
      label={group.score === null ? <span className="na">—</span> : <strong className={group.provisional ? "provisional" : undefined}>{group.score.toFixed(1)}</strong>}
      title={`${group.name} score`}
      plain
      align={align}
      ariaLabel={`${group.name}: ${group.score === null ? "not scored" : `${group.score.toFixed(1)} out of 10${group.provisional ? ", provisional" : ""}`}. Explain this score`}
    >
      {group.explanation}
    </Tip>
  );
}

export function ScoreGrid({ groups }: { groups: GroupScore[] }) {
  return (
    <div className="score-grid">
      {groups.map((g, i) => (
        <article className="score" key={g.id}>
          <span>{g.name}</span>
          <ScoreNumber group={g} align={i >= groups.length - 2 ? "right" : "left"} />
          <small>{g.score === null ? "not scored yet" : g.provisional ? "/10 · provisional" : "/10 · computed"}</small>
          <div className="bar" aria-hidden="true">
            <i className={g.provisional ? "provisional" : undefined} style={{ width: `${(g.score ?? 0) * 10}%` }} />
          </div>
          <em>Evidence coverage: {g.coverage}%</em>
        </article>
      ))}
    </div>
  );
}

export function CalcPanel({ group }: { group: GroupScore }) {
  const excluded = group.factors.filter((f) => !f.counted);
  return (
    <div className="calc">
      <p className="detail-label">How this score was calculated</p>
      <p>
        Score = Σ(weight × factor rating) ÷ Σ(weights of evidenced factors). Each factor rating comes from a fixed rubric shared by
        every phone; pending factors are left out of the score and lower evidence coverage instead.
      </p>
      <code>{group.formula}</code>
      <p>
        Evidence coverage = evidenced weight ÷ total weight = {group.factors.filter((f) => f.counted).reduce((s, f) => s + f.weight, 0)} ÷{" "}
        {group.factors.reduce((s, f) => s + f.weight, 0)} = <b>{group.coverage}%</b>
      </p>
      <ul>
        {group.factors.map((f) => (
          <li key={f.key}>
            <b>{f.definition.name}</b> ({f.weight}%): {f.definition.rubricNote}
            {f.classNote ? ` ${f.classNote}` : ""}
          </li>
        ))}
      </ul>
      {excluded.length ? (
        <p className="warnline">
          Excluded: {excluded.map((f) => `${f.definition.name} — ${f.exclusion}`).join(" · ")}
        </p>
      ) : null}
    </div>
  );
}

export function EvidenceTable({ group }: { group: GroupScore }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={`${group.name} evidence table`}>
      <table>
        <thead>
          <tr>
            <th scope="col">Factor</th>
            <th scope="col">Weight</th>
            <th scope="col">Value</th>
            <th scope="col">Rating</th>
            <th scope="col">Evidence</th>
            <th scope="col">Source</th>
          </tr>
        </thead>
        <tbody>
          {group.factors.map((f) => {
            const e = f.entry;
            return (
              <tr key={f.key} className={f.counted ? "" : "excluded"}>
                <td>
                  {f.definition.name}
                  <small>{f.definition.meaning}</small>
                </td>
                <td className="num">{f.weight}%</td>
                <td>
                  {e ? e.value : "Not entered"}
                  {e?.variants?.map((v) => (
                    <span className="variant" key={v.label}>
                      {v.label}: {v.value}
                    </span>
                  ))}
                  {e?.note ? <span className="note">{e.note}</span> : null}
                </td>
                <td className="num">{f.rating === null ? "—" : <span className="rating">{f.rating.toFixed(1)}</span>}</td>
                <td>
                  <Badge type={f.counted ? e!.evidence : "Data pending"} />
                  {e && !f.counted && e.evidence !== "Data pending" ? <small>{f.exclusion}</small> : null}
                  {e && f.counted ? (
                    <small>{e.reportedBy === "manufacturer" ? "Manufacturer-reported" : e.reportedBy === "independent" ? "Independently measured" : "Basis"}</small>
                  ) : null}
                </td>
                <td>
                  {f.source ? (
                    <>
                      {f.source.url && f.source.status === "verified" ? (
                        <a href={f.source.url} target="_blank" rel="noopener noreferrer">
                          {f.source.name}
                        </a>
                      ) : (
                        <span>
                          {f.source.name} <span className="status-unavail">(unavailable)</span>
                        </span>
                      )}
                      <small>{formatDate(e?.date ?? null)}</small>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function GroupMeter({ group, dark }: { group: GroupScore; dark?: boolean }) {
  return <Meter value={group.coverage} dark={dark} />;
}
