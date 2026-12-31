// Words for the "What changed" log (lib/changelog.ts), in either language. Every sentence is a
// template translated in lib/i18n-ar.ts; the figures are filled in from the entries.
import { CHANGELOG } from "../data/changelog.ts";
import { entryIds, entryPhones, type ChangeEntry, type FactorMove, type Measure, type ScoreField, type ScoreMove } from "./changelog.ts";
import { t, type Locale } from "./i18n.ts";
import { scoreHistory, type HistoryPoint } from "./score-history.ts";
import { groupName, factorName } from "./labels.ts";
import { FACTORS } from "./rubrics.ts";
import type { FactorKey } from "./types.ts";

const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });

export function fieldName(locale: Locale, f: ScoreField): string {
  if (f === "overall") return t(locale, "Overall score");
  if (f === "coverage") return t(locale, "Evidence coverage");
  return groupName(locale, f);
}

export function scoreText(locale: Locale, f: ScoreField, v: number | null): string {
  if (v === null) return f === "coverage" ? "0%" : t(locale, "not enough evidence");
  return f === "coverage" ? `${v}%` : v.toFixed(1);
}

/** A factor's measure as people read it: 0.781 → 1/1.28", 5000 → 5,000mAh. */
export function measureText(locale: Locale, key: FactorKey, m: Measure | null): string {
  if (m === null) return t(locale, "Data pending");
  const r = FACTORS[key].rubric;
  if (r.kind === "levels") return typeof m === "string" && r.levels[m] ? t(locale, r.levels[m].label) : String(m);
  if (typeof m !== "number") return String(m);
  switch (key) {
    case "main-sensor-size":
      return m >= 0.995 ? `1"` : `1/${(1 / m).toFixed(2).replace(/\.?0+$/, "")}"`;
    case "telephoto-optical-zoom":
      return `${num(m)}×`;
    case "ultrawide-resolution":
      return `${num(m)}MP`;
    case "max-4k-framerate":
      return `${num(m)}fps`;
    case "display-refresh-rate":
      return `${num(m)}Hz`;
    case "sustained-performance":
      return `${num(m)}%`;
    case "display-size":
      return t(locale, "{n} inches", { n: num(m) });
    case "ram":
    case "base-storage":
      return `${num(m)}GB`;
    case "software-support-years":
      return t(locale, "{n} years", { n: num(m) });
    case "battery-capacity":
      return `${num(m)}mAh`;
    case "wired-charging":
    case "wireless-charging":
      return `${num(m)}W`;
    case "independent-endurance":
      return t(locale, "{n} hours", { n: num(m) });
    case "launch-price-usd":
      return `$${num(m)}`;
    case "independent-camera-score":
    case "independent-video-score":
    case "gpu-benchmark":
    case "cpu-benchmark":
      return t(locale, "{n} points", { n: num(m) });
    default:
      return num(m);
  }
}

export const factorMoveText = (locale: Locale, f: FactorMove) =>
  t(locale, "{factor}: {from} → {to}", { factor: factorName(locale, f.key), from: measureText(locale, f.key, f.from), to: measureText(locale, f.key, f.to) });

export const scoreValueText = (locale: Locale, s: ScoreMove) => t(locale, "{field}: {value}", { field: fieldName(locale, s.field), value: scoreText(locale, s.field, s.to) });

export const scoreMoveText = (locale: Locale, s: ScoreMove) =>
  t(locale, "{field}: {from} → {to}", { field: fieldName(locale, s.field), from: scoreText(locale, s.field, s.from), to: scoreText(locale, s.field, s.to) });

/** "up", "down" or "" for colouring a score move. Coverage going up is good news too. */
export function direction(s: ScoreMove): "up" | "down" | "" {
  if (s.from === null && s.to === null) return "";
  if (s.from === null) return "up";
  if (s.to === null) return "down";
  return s.to > s.from ? "up" : s.to < s.from ? "down" : "";
}

export function typeLabel(locale: Locale, e: ChangeEntry): string {
  if (e.type === "added") return t(locale, "New phone");
  if (e.type === "removed") return t(locale, "Removed");
  if (e.type === "method") return t(locale, "Method change");
  return e.factors.length && e.factors.every((f) => f.from === null) ? t(locale, "New evidence") : t(locale, "Evidence update");
}

export function entryTitle(locale: Locale, e: ChangeEntry): string {
  if (e.type === "added") return t(locale, "{phone} added to Basis", { phone: e.name });
  if (e.type === "removed") return t(locale, "{phone} removed from Basis", { phone: e.name });
  if (e.type === "method") return t(locale, "Scoring method changed");
  if (!e.factors.length) return t(locale, "Scores updated for {phone}", { phone: e.name });
  return e.factors.every((f) => f.from === null) ? t(locale, "New evidence for {phone}", { phone: e.name }) : t(locale, "Evidence updated for {phone}", { phone: e.name });
}

const sep = (locale: Locale) => (locale === "ar" ? "، " : ", ");

/** One short line: what an entry did to this phone (phone pages). */
export function entrySummary(locale: Locale, e: ChangeEntry): string {
  if (e.type === "added") return t(locale, "added to Basis");
  if (e.type === "removed") return t(locale, "removed from Basis");
  if (e.type === "method") return t(locale, "scoring method changed");
  if (!e.factors.length) return t(locale, "scores updated");
  const names = e.factors.slice(0, 2).map((f) => factorName(locale, f.key)).join(sep(locale));
  const more = e.factors.length - 2;
  return more > 0 ? t(locale, "{factors} and {n} more", { factors: names, n: more }) : names;
}

/** Every line of an entry as plain text (the RSS feed). */
export function entryLines(locale: Locale, e: ChangeEntry): string[] {
  if (e.type === "removed") return [];
  if (e.type === "method")
    return [
      ...(e.note ? [t(locale, e.note)] : []),
      ...e.phones.map((p) => `${p.name}: ${p.scores.map((s) => scoreMoveText(locale, s)).join(sep(locale))}`),
    ];
  if (e.type === "added") return e.scores.map((s) => scoreValueText(locale, s));
  return [...(e.note ? [t(locale, e.note)] : []), ...e.factors.map((f) => factorMoveText(locale, f)), ...e.scores.map((s) => scoreMoveText(locale, s))];
}

/** The log newest first, each entry with its anchor on /changes/. */
export function changesNewestFirst(): { entry: ChangeEntry; id: string }[] {
  const ids = entryIds(CHANGELOG);
  return CHANGELOG.map((entry, i) => ({ entry, id: ids[i] })).reverse();
}

/** The phone's overall score over time (phone pages); empty when the log has under two points for it. */
export function historyOf(slug: string): HistoryPoint[] {
  const ids = entryIds(CHANGELOG);
  return scoreHistory(CHANGELOG.map((entry, i) => ({ entry, id: ids[i] })), slug);
}

/** The log newest first, only what concerns one phone; method entries keep just that phone's scores. */
export function changesForPhone(slug: string): { entry: ChangeEntry; id: string }[] {
  return changesNewestFirst().flatMap(({ entry, id }) => {
    if (!entryPhones(entry).includes(slug)) return [];
    return [{ entry: entry.type === "method" ? { ...entry, phones: entry.phones.filter((p) => p.phone === slug) } : entry, id }];
  });
}

/** The most recent entry about a phone, if any. */
export function latestChange(slug: string): { entry: ChangeEntry; id: string } | null {
  return changesNewestFirst().find(({ entry }) => entryPhones(entry).includes(slug)) ?? null;
}
