import { PhoneView, phoneMeta, phoneParams } from "../../../../views/PhoneView.tsx";

export const dynamicParams = false;
export const generateStaticParams = phoneParams;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return phoneMeta("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <PhoneView locale="en" slug={(await params).slug} />;
}
