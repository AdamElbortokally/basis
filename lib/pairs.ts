/** Pair URLs list the two slugs alphabetically, so a link never changes when phones are added or reordered. */
export function pairSlugFor(slugA: string, slugB: string) {
  const [x, y] = [slugA, slugB].sort();
  return `${x}-vs-${y}`;
}
