import { VsView, vsMeta, vsParams } from "../../../../../views/VsView.tsx";

export const dynamicParams = false;
export const generateStaticParams = vsParams;

type Props = { params: Promise<{ pair: string }> };

export async function generateMetadata({ params }: Props) {
  return vsMeta("ar", (await params).pair);
}

export default async function Page({ params }: Props) {
  return <VsView locale="ar" pair={(await params).pair} />;
}
