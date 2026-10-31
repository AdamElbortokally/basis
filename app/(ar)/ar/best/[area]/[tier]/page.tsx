import { bestForMeta } from "../../../../../../lib/best-for-meta.ts";
import { BestForView, bestForTierParams } from "../../../../../../views/BestForView.tsx";

export const dynamicParams = false;
export const generateStaticParams = bestForTierParams;

type Props = { params: Promise<{ area: string; tier: string }> };

export async function generateMetadata({ params }: Props) {
  const { area, tier } = await params;
  return bestForMeta("ar", area, tier);
}

export default async function Page({ params }: Props) {
  const { area, tier } = await params;
  return <BestForView locale="ar" areaSlug={area} tierId={tier} />;
}
