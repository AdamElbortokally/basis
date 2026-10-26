import { SourcesView, sourcesMeta } from "../../../views/SourcesView.tsx";

export const metadata = sourcesMeta("en");

export default function Page() {
  return <SourcesView locale="en" />;
}
