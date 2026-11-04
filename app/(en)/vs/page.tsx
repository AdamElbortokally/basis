import { VsIndexView, vsIndexMeta } from "../../../views/VsIndexView.tsx";

export const metadata = vsIndexMeta("en");

export default function Page() {
  return <VsIndexView locale="en" />;
}
