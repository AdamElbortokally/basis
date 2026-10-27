import { TranslateView, translateMeta } from "../../../views/TranslateView.tsx";

export const metadata = translateMeta("en");

export default function Page() {
  return <TranslateView locale="en" />;
}
