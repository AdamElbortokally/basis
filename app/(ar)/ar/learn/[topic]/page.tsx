import { ExplainerView, explainerMeta, explainerParams } from "../../../../../views/ExplainerView.tsx";

export const dynamicParams = false;
export const generateStaticParams = explainerParams;

type Props = { params: Promise<{ topic: string }> };

export async function generateMetadata({ params }: Props) {
  return explainerMeta("ar", (await params).topic);
}

export default async function Page({ params }: Props) {
  return <ExplainerView locale="ar" slug={(await params).topic} />;
}
