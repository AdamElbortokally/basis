import { FindMyPhoneView, findMeta } from "../../../views/FindMyPhoneView.tsx";

export const metadata = findMeta("en");

export default function Page() {
  return <FindMyPhoneView locale="en" />;
}
