import { CompareView, compareMeta } from "../../../views/CompareView.tsx";

export const metadata = compareMeta("en");

export default function Page() {
  return <CompareView locale="en" />;
}
