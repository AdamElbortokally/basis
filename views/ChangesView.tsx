import { BreadcrumbLd } from "../components/JsonLd.tsx";
import { ChangesFilter } from "../components/ChangesFilter.tsx";
import { CHANGELOG } from "../data/changelog.ts";
import { KINDS, searchText, type Kind } from "../lib/changes-filter.ts";
import type { ChangeEntry, ScoreMove } from "../lib/changelog.ts";
import { changesNewestFirst, direction, entryTitle, factorMoveText, fieldName, scoreMoveText, scoreText, scoreValueText, typeLabel } from "../lib/changelog-text.ts";
import { href, t, type Locale } from "../lib/i18n.ts";
import { pageMeta } from "../lib/meta.ts";
import { formatDate, getPhone } from "../lib/phones.ts";

export const changesMeta = (locale: Locale) => {
  const m = pageMeta(locale, "/changes/");
  return { ...m, alternates: { ...m.alternates, types: { "application/rss+xml": href(locale, "/changes/feed.xml") } } };
};

/** Chip labels. "Evidence" covers new evidence and corrections to existing figures. */
const KIND_LABEL: Record<Kind, (locale: Locale) => string> = {
  added: (l) => t(l, "New phone"),
  evidence: (l) => t(l, "Evidence"),
  method: (l) => t(l, "Method change"),
  removed: (l) => t(l, "Removed"),
};

/** One score move as a small visual: field, "from ▸ to", a tiny bar with the moved stretch marked, and the delta. The sentence stays for screen readers. */
function Move({ locale, s }: { locale: Locale; s: ScoreMove }) {
  const full = s.field === "coverage" ? 100 : 10;
  const both = s.from !== null && s.to !== null;
  const lo = both ? Math.min(s.from as number, s.to as number) : 0;
  const diff = both ? (s.to as number) - (s.from as number) : 0;
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / full) * 100))}%`;
  const deltaText = both ? `${diff > 0 ? "+" : diff < 0 ? "−" : "±"}${Math.abs(diff).toFixed(s.field === "coverage" ? 0 : 1)}${s.field === "coverage" ? "%" : ""}` : "";
  return (
    <>
      <span className="visually-hidden">{scoreMoveText(locale, s)}</span>
      <span className="mv-visual" aria-hidden="true">
        <span className="mv-field">{fieldName(locale, s.field)}</span>
        <span className="mv-fig">
          {scoreText(locale, s.field, s.from)} <i className="mv-arrow">▸</i> <b>{scoreText(locale, s.field, s.to)}</b>
        </span>
        {both ? (
          <>
            <span className="mv-bar">
              <u className="mv-base" style={{ width: pct(lo) }} />
              <u className="mv-gap" style={{ insetInlineStart: pct(lo), width: pct(Math.abs(diff)) }} />
            </span>
            <span className="mv-delta">{deltaText}</span>
          </>
        ) : null}
      </span>
    </>
  );
}

function Moves({ locale, scores, startOnly }: { locale: Locale; scores: ScoreMove[]; startOnly?: boolean }) {
  if (!scores.length) return null;
  return (
    <ul className={`change-scores${startOnly ? "" : " change-moves"}`}>
      {scores.map((s) => (
        <li key={s.field} className={startOnly ? "" : `move-${direction(s)}`}>
          {startOnly ? scoreValueText(locale, s) : <Move locale={locale} s={s} />}
        </li>
      ))}
    </ul>
  );
}

function PhoneLink({ locale, slug, name }: { locale: Locale; slug: string; name: string }) {
  return getPhone(slug) ? <a href={href(locale, `/phones/${slug}/`)}>{name}</a> : <>{name}</>;
}

function Entry({ locale, e, id }: { locale: Locale; e: ChangeEntry; id: string }) {
  return (
    <article className={`change change-${e.type}`} id={id} data-change data-kind={e.type} data-text={searchText(e)}>
      <p className="change-type">{typeLabel(locale, e)}</p>
      {e.type === "method" ? (
        <>
          <h3>{entryTitle(locale, e)}</h3>
          {e.note ? <p className="change-note">{t(locale, e.note)}</p> : null}
          {e.atTheTime ? <p className="change-fine">{t(locale, "Scores in this entry are as the method gave them just before and just after the change.")}</p> : null}
          <details>
            <summary>
              {e.phones.length === 1 ? t(locale, "{n} phone's scores moved", { n: 1 }) : t(locale, "{n} phones' scores moved", { n: e.phones.length })} <span aria-hidden="true">+</span>
            </summary>
            <ul className="change-phones">
              {e.phones.map((p) => (
                <li key={p.phone}>
                  <b>
                    <PhoneLink locale={locale} slug={p.phone} name={p.name} />
                  </b>
                  <Moves locale={locale} scores={p.scores} />
                </li>
              ))}
            </ul>
          </details>
        </>
      ) : (
        <>
          <h3>
            <PhoneLink locale={locale} slug={e.phone} name={entryTitle(locale, e)} />
          </h3>
          {e.type === "evidence" && e.note ? <p className="change-note">{t(locale, e.note)}</p> : null}
          {e.type === "evidence" && e.factors.length ? (
            <ul className="change-factors">
              {e.factors.map((f) => (
                <li key={f.key}>{factorMoveText(locale, f)}</li>
              ))}
            </ul>
          ) : null}
          {e.type === "evidence" && !e.factors.length ? <p className="change-fine">{t(locale, "No factor changed; the launch price, which sets the phones it is rated against, did.")}</p> : null}
          {e.type !== "removed" ? <Moves locale={locale} scores={e.scores} startOnly={e.type === "added"} /> : null}
        </>
      )}
    </article>
  );
}

export function ChangesView({ locale }: { locale: Locale }) {
  const list = changesNewestFirst();
  const days: { date: string; items: typeof list }[] = [];
  for (const item of list) {
    const day = days.at(-1);
    if (day?.date === item.entry.date) day.items.push(item);
    else days.push({ date: item.entry.date, items: [item] });
  }
  const backfilled = CHANGELOG.filter((e) => e.commit);
  const backfillEnd = backfilled.at(-1)?.date ?? null;
  return (
    <>
      <BreadcrumbLd locale={locale} trail={["/changes/"]} />
      <section className="page-head page-head-tight section-shell">
        <p className="eyebrow">{t(locale, "What changed")}</p>
        <h1>{t(locale, "Every score that moved, and why")}</h1>
        <p className="lede">
          {t(
            locale,
            "Scores on Basis change when new evidence arrives, when a figure is corrected and when the method changes. Each change is logged here, newest first, with the scores as each phone's own page shows them.",
          )}
        </p>
        <p className="updated">
          {t(locale, "{n} changes logged.", { n: CHANGELOG.length })}{" "}
          <a className="text-link" href={href(locale, "/changes/feed.xml")}>
            {t(locale, "Follow in a feed reader (RSS)")}
          </a>
        </p>
        {backfillEnd ? (
          <p className="updated">
            {t(
              locale,
              "Changes up to {date} were reconstructed from Basis's edit history. Their evidence entries are re-scored with the current method, so they match today's pages; method entries show the scores just before and after each change.",
              { date: formatDate(backfillEnd, locale) },
            )}
          </p>
        ) : null}
        <ChangesFilter
          text={{
            chips: KINDS.filter((k) => CHANGELOG.some((e) => e.type === k)).map((k) => ({ kind: k, label: KIND_LABEL[k](locale) })),
            searchLabel: t(locale, "Search changes by phone"),
            placeholder: t(locale, "Search by phone name"),
            clear: t(locale, "Clear filters"),
            showing: t(locale, "Showing {n} of {total} changes."),
            none: t(locale, "No changes match this filter."),
          }}
        />
      </section>
      <section className="section-shell changes" style={{ paddingBottom: 80 }}>
        {days.map((d) => (
          <section className="change-day" key={d.date} id={d.date} data-day aria-labelledby={`h-${d.date}`}>
            <h2 id={`h-${d.date}`}>
              <time dateTime={d.date}>{formatDate(d.date, locale)}</time>
              <small>{d.items.length === 1 ? t(locale, "{n} change", { n: 1 }) : t(locale, "{n} changes", { n: d.items.length })}</small>
            </h2>
            <div className="change-list">
              {d.items.map(({ entry, id }) => (
                <Entry key={id} locale={locale} e={entry} id={id} />
              ))}
            </div>
          </section>
        ))}
      </section>
    </>
  );
}
