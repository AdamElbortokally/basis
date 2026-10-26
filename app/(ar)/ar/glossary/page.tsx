import { GlossaryView, glossaryMeta } from "../../../../views/GlossaryView.tsx";

export const metadata = glossaryMeta("ar");

export default function Page() {
  return <GlossaryView locale="ar" />;
}
