// Price history of one official-store listing, as a static inline SVG (server-rendered, no JavaScript).
// Geometry: lib/price-chart.ts. Only days Basis actually read the store are drawn; longer gaps are dashed.
import { formatDate } from "../lib/dates.ts";
import { t, type Locale } from "../lib/i18n.ts";
import { priceTrack } from "../lib/price-chart.ts";
import { money, priceSeries, type LocalPrice } from "../lib/prices.ts";

const W = 320;
const H = 56;

export function PriceChart({ price, locale }: { price: LocalPrice; locale: Locale }) {
  const track = priceTrack(priceSeries(price), W, H, 4);
  if (!track) return null;
  const cur = price.currency;
  const first = formatDate(track.first, locale);
  const last = formatDate(track.last, locale);
  const label = track.flat
    ? t(locale, "Price history at this store: {price} on every one of {n} days checked, {from} to {to}.", { price: money(track.low, cur, locale), n: track.days, from: first, to: last })
    : t(locale, "Price history at this store: {n} days checked, {from} to {to}. Lowest {low}, highest {high}; now {now}.", {
        n: track.days,
        from: first,
        to: last,
        low: money(track.low, cur, locale),
        high: money(track.high, cur, locale),
        now: money(price.price, cur, locale),
      });
  const end = track.points[track.points.length - 1];
  const lowest = track.flat ? null : track.points.find((p) => p.price === track.low && p !== end);
  return (
    <figure className="price-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} focusable="false">
        <path className="pc-line" d={track.path} />
        {track.gaps.map((g) => (
          <line key={g.from} className="pc-gap" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} />
        ))}
        {lowest ? <circle className="pc-low" cx={lowest.x} cy={lowest.y} r={2.5} /> : null}
        <circle className="pc-now" cx={end.x} cy={end.y} r={3} />
      </svg>
      <figcaption>
        <span>{first}</span>
        <span className="pc-range">{track.flat ? money(track.low, cur, locale) : `${money(track.low, cur, locale)} – ${money(track.high, cur, locale)}`}</span>
        <span>{last}</span>
      </figcaption>
      {track.gaps.length ? (
        <small className="pc-note">
          {t(locale, "Dashed: Basis has no readings from {from} to {to}.", { from: formatDate(track.gaps[0].from, locale), to: formatDate(track.gaps[0].to, locale) })}
          {track.gaps.length > 1 ? ` ${t(locale, "{n} more gaps like it.", { n: track.gaps.length - 1 })}` : ""}
        </small>
      ) : null}
    </figure>
  );
}
