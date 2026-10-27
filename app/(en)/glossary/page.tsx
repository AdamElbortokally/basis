import { GlossaryView, glossaryMeta } from "../../../views/GlossaryView.tsx";

export const metadata = glossaryMeta("en");

export default function Page() {
  return <GlossaryView locale="en" />;
}
