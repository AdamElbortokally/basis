import { featuredPairs, pairSlug } from "../lib/phones.ts";

/** Links to the pre-built /vs/ comparison pages, optionally only those involving some phones. */
export function FeaturedPairs({ only, skip }: { only?: string[]; skip?: string }) {
  const list = featuredPairs().filter(
    ([a, b]) => pairSlug(a, b) !== skip && (!only || only.includes(a.identity.slug) || only.includes(b.identity.slug)),
  );
  if (!list.length) return null;
  return (
    <ul className="pair-list">
      {list.map(([a, b]) => (
        <li key={pairSlug(a, b)}>
          <a href={`/vs/${pairSlug(a, b)}/`}>
            {a.identity.model} vs {b.identity.model} →
          </a>
        </li>
      ))}
    </ul>
  );
}
