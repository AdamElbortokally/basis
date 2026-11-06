// Creates a draft data file for a new phone: data/phones/_<slug>.ts
// Files starting with "_" are drafts: they are NOT on the site until renamed
// without the underscore. Every factor starts as "Data pending" — fill in only
// what you can source (see docs/ADDING-A-PHONE.md), then rename and build.
//
// Usage: npm run new-phone -- "Samsung" "Galaxy S27 Ultra"
//        npm run new-phone -- "Samsung" "Galaxy S27 Ultra" "https://official-spec-page"   (launch intake)
//
// Launch intake: with an official spec-page URL the script opens the page, refuses it unless the model's name
// is in the text (generic shells and redirects fail this), and pre-fills ONLY the figures it finds exactly one
// way on that page (battery, charging, refresh rate, RAM, storage, display size, IP rating, peak brightness).
// Anything it finds two ways, or not at all, stays "Data pending". Each pre-filled figure carries the matched
// sentence in its note. The draft stays unpublished (the "_" prefix) until you check it and rename it.
import { existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [brand, model, specUrl] = process.argv.slice(2);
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
  "satellite-messaging", "ip-rating", "display-peak-brightness", "launch-price-usd",
];

// ---- Launch intake: read figures from an official spec page ----------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
const IP_LEVELS = { IP52: "ip52", IP53: "ip53", IP54: "ip54", IP48: "ip48", IP64: "ip64", IP65: "ip65", IP66: "ip66", IP67: "ip67", IP68: "ip68" };
const found = {}; // factor key -> entry text
const report = [];
let sources = "";
if (specUrl) {
  if (!/^https:\/\//.test(specUrl)) {
    console.error("The spec page must be an https URL.");
    process.exit(1);
  }
  let html;
  try {
    const res = await fetch(specUrl, { headers: { "user-agent": "Mozilla/5.0 (compatible; BasisIntake/1.0)", accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (e) {
    console.error(`Could not open ${specUrl}: ${e.message}. Nothing created.`);
    process.exit(1);
  }
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ");
  const name = model.toLowerCase().replace(/[^a-z0-9]+/g, "");
  if (!text.toLowerCase().replace(/[^a-z0-9]+/g, "").includes(name)) {
    console.error(`The page does not mention "${model}", so it is not that phone's spec page (it may be a generic shell or a redirect). Nothing created.`);
    process.exit(1);
  }
  const sentence = (i) => {
    const start = Math.max(text.lastIndexOf(". ", i) + 2, i - 140);
    const end = Math.min((text.indexOf(". ", i) + 1 || text.length), i + 160);
    return text.slice(start, end).trim();
  };
  // All matches of a pattern: [{ n, at }].
  const all = (re, f = (m) => Number(m[1].replace(/,/g, ""))) => [...text.matchAll(re)].map((m) => ({ n: f(m), at: m.index }));
  const only = (key, list, make, ok = () => true) => {
    const vals = [...new Set(list.map((x) => x.n).filter(ok))];
    if (vals.length === 1) {
      found[key] = { ...make(vals[0]), snippet: sentence(list.find((x) => x.n === vals[0]).at) };
      report.push(`  filled   ${key}: ${found[key].value}`);
    } else report.push(`  pending  ${key}: ${vals.length ? `found ${vals.join(" / ")} — ambiguous, check by hand` : "not found on the page"}`);
  };
  const spec = (value, measure) => ({ value, measure, evidence: "Official specification" });
  only("battery-capacity", all(/(\d[\d,]{3,5})\s*mAh/gi), (n) => spec(`${n.toLocaleString("en-US")} mAh`, n), (n) => n >= 2500 && n <= 10000);
  only("wired-charging", all(/(\d{2,3})\s*W\s*(?:wired|TurboPower|fast[- ]charg|super ?charg|hyper ?charg|supervooc|flash charg)/gi), (n) => spec(`${n} W`, n), (n) => n >= 10 && n <= 240);
  only("wireless-charging", all(/(\d{1,3})\s*W\s*wireless/gi), (n) => spec(`${n} W wireless`, n), (n) => n >= 5 && n <= 100);
  only("display-refresh-rate", all(/(\d{2,3})\s*Hz[^.]{0,30}refresh|refresh rate[^.]{0,30}?(\d{2,3})\s*Hz/gi, (m) => Number(m[1] ?? m[2])), (n) => spec(`${n} Hz`, n), (n) => n >= 60 && n <= 240);
  only("ram", all(/(\d{1,2})\s*GB\s*(?:of\s*)?(?:LPDDR|RAM)/gi), (n) => spec(`${n} GB`, n), (n) => n >= 3 && n <= 24);
  only("base-storage", all(/(\d{2,4})\s*GB\s*(?:of\s*)?(?:UFS|storage|ROM|internal)/gi), (n) => spec(`${n} GB`, n), (n) => n >= 32 && n <= 1024);
  only("display-size", all(/(\d\.\d{1,2})\s*(?:-\s*)?(?:inch|in\b|")/gi, (m) => Number(m[1])), (n) => spec(`${n} inches`, n), (n) => n >= 5 && n <= 9);
  const ips = [...new Set([...text.matchAll(/\bIP(\d{2})\b/g)].map((m) => `IP${m[1]}`))];
  const ipAt = text.search(/\bIP\d{2}\b/);
  if (ips.includes("IP68") && ips.includes("IP69")) {
    found["ip-rating"] = { ...spec("IP68 and IP69", "ip69"), snippet: sentence(ipAt) };
    report.push("  filled   ip-rating: IP68 and IP69");
  } else if (ips.length === 1 && IP_LEVELS[ips[0]]) {
    found["ip-rating"] = { ...spec(ips[0], IP_LEVELS[ips[0]]), snippet: sentence(ipAt) };
    report.push(`  filled   ip-rating: ${ips[0]}`);
  } else report.push(`  pending  ip-rating: ${ips.length ? `found ${ips.join(" / ")} — check by hand` : "not found on the page"}`);
  // Peak brightness is a maker's claim, and figures of 4,500 nits or more stay pending (see the rubric note).
  only("display-peak-brightness", all(/(\d[\d,]{2,4})\s*nits/gi), (n) => ({ value: `Up to ${n.toLocaleString("en-US")} nits`, measure: n, evidence: "Manufacturer claim" }), (n) => n >= 300 && n < 4500);
  if (!Object.keys(found).length) {
    console.error(`Opened ${specUrl}, but found no spec figure on it (it may be a page that fills in its specs with scripts, or not the spec page). Nothing created. Try the brand's full-specifications page, or run without a URL and fill the draft by hand.`);
    process.exit(1);
  }
  if (/e-?sim/i.test(text)) report.push("  note     the page mentions eSIM: confirm which models and set esim-support by hand");
  sources = `    {
      id: "official-spec-page",
      name: ${JSON.stringify(`${brand} — ${model} official specifications`)},
      publisher: ${JSON.stringify(brand)},
      url: ${JSON.stringify(specUrl)},
      accessed: ${JSON.stringify(today.slice(0, 7))},
      status: "verified",
      note: "Opened by scripts/new-phone.mjs on ${today}; the figures below were read from this page. Check each against the page before publishing.",
    },
`;
}
const factorLine = (k) => {
  const f = found[k];
  if (!f) return `    "${k}": { value: "Data pending", measure: null, evidence: "Data pending", reportedBy: "none", sourceId: null, date: null, note: "Not yet researched." },`;
  return `    "${k}": { value: ${JSON.stringify(f.value)}, measure: ${JSON.stringify(f.measure)}, evidence: ${JSON.stringify(f.evidence)}, reportedBy: "manufacturer", sourceId: "official-spec-page", date: ${JSON.stringify(today)}, note: ${JSON.stringify(`Read automatically on ${today}. Page text: "${f.snippet}"`)} },`;
};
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
  sources: [
${sources}  ],
  factors: {
${KEYS.map(factorLine).join("\n")}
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
console.log(`Draft created: data/phones/_${slug}.ts`);
if (specUrl) {
  console.log(`Read ${specUrl}:\n${report.join("\n")}`);
  console.log("\nStill needed before it can be published (unfilled figures stay Data pending; the overall score is withheld until every area has enough evidence):");
  console.log("  - release date + release source, launch price + source, weight, regional notes, use cases, verdict, Arabic text, illustration;");
  console.log("  - independent tests (camera/video score, GPU and CPU benchmarks, endurance) for the areas that need them;");
  console.log("  - the sources and figures above, checked by hand against the page. Then rename to " + slug + ".ts and run npm run build.");
} else console.log(`Fill it in from sources, then rename it to ${slug}.ts and run npm run build.`);
