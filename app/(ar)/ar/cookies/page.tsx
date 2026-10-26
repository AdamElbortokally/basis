import { CookiesView, cookiesMeta } from "../../../../views/CookiesView.tsx";

export const metadata = cookiesMeta("ar");

export default function Page() {
  return <CookiesView locale="ar" />;
}
