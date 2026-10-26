import { BestView, bestMeta } from "../../../views/BestView.tsx";

export const metadata = bestMeta("en");

export default function Page() {
  return <BestView locale="en" />;
}
