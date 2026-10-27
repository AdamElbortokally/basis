import { siteCard } from "../../../../lib/share-card.tsx";

// The share preview for every Arabic page without its own (phone and comparison pages draw theirs).
export const dynamic = "force-static";

export function GET() {
  return siteCard("ar");
}
