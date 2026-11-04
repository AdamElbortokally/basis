import { ShortlistView, shortlistMeta } from "../../../../views/ShortlistView.tsx";

export const metadata = shortlistMeta("ar");

export default function Page() {
  return <ShortlistView locale="ar" />;
}
