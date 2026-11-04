import { ShortlistView, shortlistMeta } from "../../../views/ShortlistView.tsx";

export const metadata = shortlistMeta("en");

export default function Page() {
  return <ShortlistView locale="en" />;
}
