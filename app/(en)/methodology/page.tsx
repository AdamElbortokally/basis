import { MethodologyView, methodologyMeta } from "../../../views/MethodologyView.tsx";

export const metadata = methodologyMeta("en");

export default function Page() {
  return <MethodologyView locale="en" />;
}
