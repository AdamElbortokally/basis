import { HomeView, homeMeta } from "../../../views/HomeView.tsx";

export const metadata = homeMeta("ar");

export default function Page() {
  return <HomeView locale="ar" />;
}
