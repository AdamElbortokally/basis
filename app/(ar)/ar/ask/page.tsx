import { AskView, askMeta } from "../../../../views/AskView.tsx";

export const metadata = askMeta("ar");

export default function Page() {
  return <AskView locale="ar" />;
}
