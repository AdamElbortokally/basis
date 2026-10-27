import { AboutView, aboutMeta } from "../../../../views/AboutView.tsx";

export const metadata = aboutMeta("ar");

export default function Page() {
  return <AboutView locale="ar" />;
}
