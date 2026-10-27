import { ChangesView, changesMeta } from "../../../../views/ChangesView.tsx";

export const metadata = changesMeta("ar");

export default function Page() {
  return <ChangesView locale="ar" />;
}
