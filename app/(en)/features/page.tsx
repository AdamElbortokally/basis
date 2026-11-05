import { FeaturesView, featuresMeta } from "../../../views/FeaturesView.tsx";

export const metadata = featuresMeta("en");

export default function Page() {
  return <FeaturesView locale="en" />;
}
