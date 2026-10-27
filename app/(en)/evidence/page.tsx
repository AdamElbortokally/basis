import { EvidenceView, evidenceMeta } from "../../../views/EvidenceView.tsx";

export const metadata = evidenceMeta("en");

export default function Page() {
  return <EvidenceView locale="en" />;
}
