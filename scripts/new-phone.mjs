// Creates a draft data file for a new phone: data/phones/_<slug>.ts
// Files starting with "_" are drafts: they are NOT on the site until renamed
// without the underscore. Every factor starts as "Data pending" — fill in only
// what you can source (see docs/ADDING-A-PHONE.md), then rename and build.
//
// Usage: npm run new-phone -- "Samsung" "Galaxy S27 Ultra"
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [brand, model] = process.argv.slice(2);
if (!brand || !model) {
  console.error('Usage: npm run new-phone -- "<Brand>" "<Model>"   e.g. npm run new-phone -- "Samsung" "Galaxy S27 Ultra"');
  process.exit(1);
}
const slug = model.toLowerCase().replace(/\+/g, " plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "phones");
const file = join(dir, `_${slug}.ts`);
if (existsSync(file) || existsSync(join(dir, `${slug}.ts`))) {
  console.error(`A file for ${slug} already exists.`);
  process.exit(1);
}
const KEYS = [
  "main-sensor-size", "telephoto-optical-zoom", "ultrawide-resolution", "independent-camera-score", "max-4k-framerate",
  "pro-video-formats", "independent-video-score", "display-refresh-rate", "cooling-design", "gpu-benchmark",
  "sustained-performance", "display-size", "ram", "base-storage", "software-support-years", "cpu-benchmark",
  "battery-capacity", "wired-charging", "wireless-charging", "independent-endurance", "esim-support",
  "satellite-messaging", "ai-benchmark", "launch-price-usd",
];
const pending = (k) =>
  `    "${k}": { value: "Data pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null, note: "Not yet researched." },`;
const region = `{ sim: "Not confirmed by Basis sources — check local listing.", bands: "Not confirmed by Basis sources — check local listing.", charging: "Not confirmed by Basis sources — check local listing.", availability: "Not confirmed by Basis sources — check local listing." }`;
const useCase = `{
      summary: "TODO",
      chain: { spec: "TODO", hardware: "TODO", capability: "TODO", benefit: "TODO", bestFor: "TODO" },
      scenarios: ["TODO"],
      limitations: "TODO",
    }`;
const now = new Date().toISOString().slice(0, 7);
const src = `// DRAFT — not on the site until this file is renamed to ${slug}.ts
import type { PhoneData } from "../../lib/types.ts";

const phone: PhoneData = {
  identity: {
    slug: "${slug}",
    brand: ${JSON.stringify(brand)},
    model: ${JSON.stringify(model)},
    announced: "YYYY-MM-DD",
    released: "YYYY-MM-DD",
    releaseSourceId: "TODO-source-id",
    displaySize: "TODO",
    weight: "TODO",
  },
  pricing: { launchPriceUSD: null, display: "Price varies by market", note: "TODO", sourceId: null },
  regional: { us: ${region}, europe: ${region}, middleEast: ${region}, asia: ${region} },
  specs: [],
  sources: [],
  factors: {
${KEYS.map(pending).join("\n")}
  },
  useCases: {
    photography: ${useCase},
    video: ${useCase},
    gaming: ${useCase},
    productivity: ${useCase},
    battery: ${useCase},
  },
  strengths: [],
  weaknesses: [],
  verdict: {
    headline: "TODO",
    bestFor: ["TODO"],
    avoidIf: ["TODO"],
    reasonToBuy: "TODO",
    reasonNotTo: "TODO",
    overlookedAdvantage: "TODO",
    overlookedWeakness: "TODO",
  },
  analysisUpdated: "${now}",
  illustration: { frame: "#2a2f2c", back: "#3a4a44", backAccent: "#5f7a70", camera: "island-3", screen: ["#173e3a", "#2f5f55", "#071c20"] },
};

export default phone;
`;
writeFileSync(file, src);
console.log(`Draft created: data/phones/_${slug}.ts\nFill it in from sources, then rename it to ${slug}.ts and run npm run build.`);
