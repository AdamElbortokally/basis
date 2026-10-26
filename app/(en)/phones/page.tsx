import { PhonesView, phonesMeta } from "../../../views/PhonesView.tsx";

export const metadata = phonesMeta("en");

export default function Page() {
  return <PhonesView locale="en" />;
}
