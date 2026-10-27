import { CookiesView, cookiesMeta } from "../../../views/CookiesView.tsx";

export const metadata = cookiesMeta("en");

export default function Page() {
  return <CookiesView locale="en" />;
}
