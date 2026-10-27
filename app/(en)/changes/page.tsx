import { ChangesView, changesMeta } from "../../../views/ChangesView.tsx";

export const metadata = changesMeta("en");

export default function Page() {
  return <ChangesView locale="en" />;
}
