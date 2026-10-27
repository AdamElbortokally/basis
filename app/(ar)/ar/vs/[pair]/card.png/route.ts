import { vsCard } from "../../../../../../lib/share-card.tsx";
import { vsParams } from "../../../../../../views/VsView.tsx";

// The comparison's share preview, drawn at build time (lib/share-card.tsx).
export const dynamic = "force-static";
export const generateStaticParams = vsParams;

export async function GET(_: Request, { params }: { params: Promise<{ pair: string }> }) {
  return vsCard("ar", (await params).pair);
}
