import { phoneCard } from "../../../../../../lib/share-card.tsx";
import { phoneParams } from "../../../../../../views/PhoneView.tsx";

// The phone's share preview, drawn at build time (lib/share-card.tsx).
export const dynamic = "force-static";
export const generateStaticParams = phoneParams;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  return phoneCard("ar", (await params).slug);
}
