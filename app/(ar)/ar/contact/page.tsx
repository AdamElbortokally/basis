import { ContactView, contactMeta } from "../../../../views/ContactView.tsx";

export const metadata = contactMeta("ar");

export default function Page() {
  return <ContactView locale="ar" />;
}
