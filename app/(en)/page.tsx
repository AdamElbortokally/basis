import { HomeView, homeMeta } from "../../views/HomeView.tsx";

export const metadata = homeMeta("en");

export default function Page() {
  return <HomeView locale="en" />;
}
