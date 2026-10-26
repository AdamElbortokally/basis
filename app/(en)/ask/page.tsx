import { AskView, askMeta } from "../../../views/AskView.tsx";

export const metadata = askMeta("en");

export default function Page() {
  return <AskView locale="en" />;
}
