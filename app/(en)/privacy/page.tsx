import { PrivacyView, privacyMeta } from "../../../views/PrivacyView.tsx";

export const metadata = privacyMeta("en");

export default function Page() {
  return <PrivacyView locale="en" />;
}
