import { TermsView, termsMeta } from "../../../views/TermsView.tsx";

export const metadata = termsMeta("en");

export default function Page() {
  return <TermsView locale="en" />;
}
