import { PhonesView, phonesMeta } from "../../../../views/PhonesView.tsx";

export const metadata = phonesMeta("ar");

export default function Page() {
  return <PhonesView locale="ar" />;
}
