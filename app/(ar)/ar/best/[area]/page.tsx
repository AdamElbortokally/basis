import { bestForMeta } from "../../../../../lib/best-for-meta.ts";
import { BestForView, bestForAreaParams } from "../../../../../views/BestForView.tsx";

export const dynamicParams = false;
export const generateStaticParams = bestForAreaParams;

type Props = { params: Promise<{ area: string }> };

export async function generateMetadata({ params }: Props) {
  return bestForMeta("ar", (await params).area, null);
}

export default async function Page({ params }: Props) {
  return <BestForView locale="ar" areaSlug={(await params).area} tierId={null} />;
}
