// Lines up two phones' spec rows for the comparison table. Each phone file names its own rows ("Capacity",
// "Capacity and charging"), so matching on the name alone left most rows blank on one side.
// Every row name is mapped to the facts it states. Rows of the two phones that share a fact become one table
// row, with each phone's own rows kept whole inside its cell: values are joined, never split, edited or dropped.
import { msg } from "./i18n.ts";
import { FACTORS } from "./rubrics.ts";
import type { FactorKey, PhoneData, SpecRow } from "./types.ts";

interface Fact {
  group: string;
  label: string;
  /** The scored factor that states the same fact, used when a phone has no spec row for it. */
  factor?: FactorKey;
  /** Finds the fact inside another row's text, in English or Arabic ("aluminium frame; IP68"). */
  within?: RegExp;
  /** Some phones lack this part, or it only describes the phone: a gap is "Not entered", not evidence that is still to come. */
  optional?: true;
}

const D = msg("Display");
const P = msg("Performance");
const C = msg("Camera");
const V = msg("Video");
const B = msg("Battery");
const N = msg("Connectivity");
const G = msg("Design");
const S = msg("Software");

/** Every fact the table can show, in table order. */
export const FACTS = {
  screen: { group: D, label: msg("Size and type"), factor: "display-size" },
  refresh: { group: D, label: msg("Refresh rate"), factor: "display-refresh-rate", within: /\d\s?(Hz|هرتز)/i },
  brightness: { group: D, label: msg("Brightness"), factor: "display-peak-brightness" },
  brightnessMeasured: { group: D, label: msg("Measured brightness") },
  screenGlass: { group: D, label: msg("Screen protection"), within: /Gorilla Glass|Shield Glass|Ceramic Shield|Ceramic Guard/i },
  bezels: { group: D, label: msg("Bezels") },
  privacy: { group: D, label: msg("Privacy Display"), within: /Privacy Display/i, optional: true },
  cover: { group: D, label: msg("Cover screen"), optional: true },
  chip: { group: P, label: msg("Chip") },
  cooling: { group: P, label: msg("Cooling"), factor: "cooling-design" },
  ram: { group: P, label: msg("Memory (RAM)"), factor: "ram" },
  storage: { group: P, label: msg("Storage"), factor: "base-storage" },
  main: { group: C, label: msg("Main camera"), factor: "main-sensor-size" },
  ultrawide: { group: C, label: msg("Ultra-wide"), factor: "ultrawide-resolution" },
  telephoto: { group: C, label: msg("Telephoto"), factor: "telephoto-optical-zoom" },
  digitalZoom: { group: C, label: msg("Digital zoom"), within: /digital|رقمي|Super Zoom|Pro Zoom/i },
  front: { group: C, label: msg("Front camera") },
  video: { group: V, label: msg("Rear video"), factor: "max-4k-framerate" },
  frontVideo: { group: V, label: msg("Front video") },
  proVideo: { group: V, label: msg("Pro formats"), factor: "pro-video-formats", within: /ProRes|\blog\b/i },
  battery: { group: B, label: msg("Battery capacity"), factor: "battery-capacity" },
  wired: { group: B, label: msg("Wired charging"), factor: "wired-charging" },
  wireless: { group: B, label: msg("Wireless charging"), factor: "wireless-charging", within: /wireless|MagSafe|\bQi2?\b|AIRVOOC|لاسلكي/i },
  reverse: { group: B, label: msg("Reverse charging"), within: /reverse|PowerShare|عكسي/i },
  chargingMeasured: { group: B, label: msg("Measured charging") },
  batteryClaim: { group: B, label: msg("Battery life (claimed)") },
  longevity: { group: B, label: msg("Longevity claim (US)") },
  network: { group: N, label: msg("Network and wireless"), within: /Wi-?Fi/i },
  sim: { group: N, label: msg("SIM"), factor: "esim-support" },
  satellite: { group: N, label: msg("Satellite"), factor: "satellite-messaging" },
  usb: { group: N, label: msg("USB"), within: /\bUSB\b/i },
  dimensions: { group: G, label: msg("Dimensions") },
  weight: { group: G, label: msg("Weight") },
  water: { group: G, label: msg("Water and dust"), factor: "ip-rating", within: /\bIP\d\d/ },
  materials: { group: G, label: msg("Materials"), within: /Gorilla Glass|\bframe\b|إطار/i },
  drop: { group: G, label: msg("Durability"), within: /MIL-STD|\bdrop\b|سقوط|military|عسكري/i },
  colours: { group: G, label: msg("Colours"), optional: true },
  os: { group: S, label: msg("Operating system"), within: /Android|\biOS\b|HyperOS|ColorOS|OriginOS|OxygenOS|One UI/i },
  updates: { group: S, label: msg("Updates"), factor: "software-support-years", within: /updat|upgrades?\b|patches|تحديث|ترقيات|تصحيحات/i },
  audio: { group: msg("Audio"), label: msg("Speakers (GSMArena)"), optional: true },
  box: { group: msg("In the box"), label: msg("Contents"), optional: true },
} satisfies Record<string, Fact>;
type FactId = keyof typeof FACTS;
const FACT_IDS = Object.keys(FACTS) as FactId[];
const fact = (id: FactId): Fact => FACTS[id];

const REAR: FactId[] = ["main", "ultrawide", "telephoto"];

/** Which facts each row name states, by "group|label". scripts/test-spec-rows.ts fails if a phone uses a name that is not here. */
const LABELS: Record<string, FactId[]> = {
  "Audio|Speakers (GSMArena)": ["audio"],
  "Battery|Apple claim": ["batteryClaim"],
  "Battery|Battery life (claimed)": ["batteryClaim"],
  "Battery|Video playback (Apple)": ["batteryClaim"],
  "Battery|Capacity": ["battery"],
  "Battery|Capacity and charging": ["battery", "wired"],
  "Battery|Charging": ["wired"],
  "Battery|Wired charging": ["wired"],
  "Battery|Wireless charging": ["wireless"],
  "Battery|Reverse charging": ["reverse"],
  "Battery|Longevity claim (US)": ["longevity"],
  "Battery|Measured 30-min charge": ["chargingMeasured"],
  "Battery|Measured charging": ["chargingMeasured"],
  "Battery|Measured charging (GSMArena)": ["chargingMeasured"],
  "Body|Dimensions": ["dimensions"],
  "Body|Water and dust": ["water"],
  "Body|Weight": ["weight"],
  "Build|Colours": ["colours"],
  "Build|Dimensions": ["dimensions"],
  "Build|Dimensions and weight": ["dimensions", "weight"],
  "Build|Durability": ["water"],
  "Build|Materials": ["materials"],
  "Build|Water and dust": ["water"],
  "Build|Water resistance": ["water"],
  "Build|Weight": ["weight"],
  "Camera|Digital zoom": ["digitalZoom"],
  "Camera|Front": ["front"],
  "Camera|Front camera": ["front"],
  "Camera|Selfie": ["front"],
  "Camera|Main": ["main"],
  "Camera|Main (GSMArena listing)": ["main"],
  "Camera|Main camera": ["main"],
  "Camera|Periscope": ["telephoto"],
  "Camera|Rear": REAR,
  "Camera|Telephoto": ["telephoto"],
  "Camera|Telephoto 1": ["telephoto"],
  "Camera|Telephoto 2": ["telephoto"],
  "Camera|Ultra Wide": ["ultrawide"],
  "Camera|Ultra-wide": ["ultrawide"],
  "Camera|Video": ["video"],
  "Camera|Video (listed by GSMArena)": ["video"],
  "Camera|Zoom": ["telephoto"],
  "Connectivity|Cellular": ["network"],
  "Connectivity|Network and wireless": ["network"],
  "Connectivity|Wireless": ["network"],
  "Connectivity|Satellite": ["satellite"],
  "Connectivity|USB": ["usb"],
  "Design|Back": ["materials"],
  "Design|Build": ["materials"],
  "Design|Materials": ["materials"],
  "Design|Colours": ["colours"],
  "Design|Launch colours": ["colours"],
  "Design|Cooling": ["cooling"],
  "Design|Dimensions": ["dimensions"],
  "Design|Dimensions and weight": ["dimensions", "weight"],
  "Design|Durability": ["drop"],
  "Design|Water and dust": ["water"],
  "Design|Water and dust (GSMArena)": ["water"],
  "Design|Water resistance": ["water"],
  "Design|Weight": ["weight"],
  "Display|Bezels": ["bezels"],
  "Display|Brightness": ["brightness"],
  "Display|Peak brightness": ["brightness"],
  "Display|Cover": ["cover"],
  "Display|Cover screen": ["cover"],
  "Display|Cover glass": ["screenGlass"],
  "Display|Protection": ["screenGlass"],
  "Display|Display": ["screen"],
  "Display|Main (inner)": ["screen"],
  "Display|Main screen": ["screen"],
  "Display|Panel": ["screen"],
  "Display|Panel (GSMArena)": ["screen"],
  "Display|Resolution": ["screen"],
  "Display|Screen": ["screen"],
  "Display|Size": ["screen"],
  "Display|Size and type": ["screen"],
  "Display|Size and brightness": ["screen", "brightness"],
  "Display|Size and refresh rate": ["screen", "refresh"],
  "Display|Measured brightness (GSMArena)": ["brightnessMeasured"],
  "Display|Measured brightness (Notebookcheck)": ["brightnessMeasured"],
  "Display|Measured max brightness": ["brightnessMeasured"],
  "Display|Privacy Display": ["privacy"],
  "Display|Refresh rate": ["refresh"],
  "In the box|Contents": ["box"],
  "In the box|Contents (Europe)": ["box"],
  "In the box|Contents (UK)": ["box"],
  "Memory|RAM / storage": ["ram", "storage"],
  "Performance|Chip": ["chip"],
  "Performance|Chipset": ["chip"],
  "Performance|GPU": ["chip"],
  "Performance|Processor": ["chip"],
  "Performance|Cooling": ["cooling"],
  "Performance|Memory": ["ram"],
  "Performance|Memory (RAM)": ["ram"],
  "Performance|RAM": ["ram"],
  "Performance|Memory and storage": ["ram", "storage"],
  "Performance|Storage": ["storage"],
  "Storage|Capacities": ["storage"],
  "Storage|Capacity options": ["storage"],
  "Software|Launch OS": ["os"],
  "Software|Operating system": ["os"],
  "Software|OS": ["os"],
  "Software|OS at launch": ["os"],
  "Software|Software": ["os"],
  "Software|Safety": ["satellite"],
  "Software|Security updates": ["updates"],
  "Software|Update commitment": ["updates"],
  "Software|Updates": ["updates"],
  "Video|Front video": ["frontVideo"],
  "Video|Other modes (GSMArena)": ["video"],
  "Video|Pro codec": ["proVideo"],
  "Video|Pro formats": ["proVideo"],
  "Video|Pro video": ["proVideo"],
  "Video|Rear and front video": ["video", "frontVideo"],
  "Video|Rear video": ["video"],
  "Video|Recording": ["video"],
  "Video|Video": ["video"],
};

/** The facts a row name states, or null for a name that is not mapped. A bracketed region or source ("SIM (US)") does not change the fact. */
export function factsFor(r: Pick<SpecRow, "group" | "label">): FactId[] | null {
  const plain = r.label.replace(/ \([^)]*\)$/, "");
  if (r.group === "Connectivity" && plain === "SIM") return ["sim"];
  return LABELS[`${r.group}|${r.label}`] ?? LABELS[`${r.group}|${plain}`] ?? null;
}

/** Facts a phone states inside a row about something else, where no pattern could tell: slug → row name → facts. */
const ALSO: Record<string, Record<string, FactId[]>> = {
  "galaxy-s26": { Durability: ["screenGlass"] },
  "galaxy-s26-plus": { Front: ["frontVideo"] },
  "galaxy-s26-ultra": { "Front camera": ["frontVideo"] },
  "oneplus-13": { Brightness: ["brightnessMeasured"], Materials: ["colours"] },
  "oppo-find-x9-pro": { Materials: ["colours"] },
  "oppo-reno14": { Colours: ["screenGlass"] },
  "pixel-11": { Durability: ["screenGlass"] },
  "redmi-note-17-pro-max": { Brightness: ["brightnessMeasured"] },
};

/** Names that mean exactly what the row title says. Any other name stays visible, so "Security updates" never reads as "Updates". */
const SAME: Record<string, string[]> = {
  "Size and type": ["Size", "Screen", "Display"],
  Chip: ["Chipset", "Processor"],
  "Memory (RAM)": ["Memory", "RAM"],
  Storage: ["Capacities", "Capacity options"],
  "Main camera": ["Main"],
  "Ultra-wide": ["Ultra Wide"],
  "Rear cameras": ["Rear"],
  "Front camera": ["Front", "Selfie"],
  "Pro formats": ["Pro video"],
  "Battery capacity": ["Capacity"],
  "Memory and storage": ["RAM / storage"],
  "Network and wireless": ["Wireless"],
  "Water and dust": ["Water resistance"],
  "Operating system": ["OS", "Software"],
};
export const sameName = (title: string[], label: string) => title.length === 1 && (label === title[0] || !!SAME[title[0]]?.includes(label));

/** Titles for rows that hold several facts. Any other mix joins the facts' own names. */
const TITLES: [FactId[], string][] = [
  [["screen", "refresh"], msg("Size and refresh rate")],
  [["screen", "brightness"], msg("Size and brightness")],
  [["ram", "storage"], msg("Memory and storage")],
  [["main", "ultrawide", "telephoto"], msg("Rear cameras")],
  [["video", "frontVideo"], msg("Rear and front video")],
  [["battery", "wired"], msg("Capacity and charging")],
  [["battery", "wired", "wireless"], msg("Capacity and charging")],
  [["dimensions", "weight"], msg("Dimensions and weight")],
  [["os", "updates"], msg("Software and updates")],
];

/** One line inside a phone's cell. */
export interface SpecPart {
  /** Shown above the value when the row title alone would not say what the value is. */
  label: string | null;
  /** null: no evidence on Basis for this fact. */
  value: string | null;
  optional?: boolean;
}
export interface ComparedRow {
  group: string;
  /** One or more names to translate and join. */
  title: string[];
  a: SpecPart[];
  b: SpecPart[];
}

interface Entry {
  row: SpecRow;
  facts: Set<FactId>;
}

const entries = (p: PhoneData): Entry[] => p.specs.map((row) => ({ row, facts: new Set(factsFor(row) ?? []) }));

/** Where one phone has a row for a fact and the other only mentions it inside another row of the same group, that row states the fact too. */
function addMentions(slug: string, side: Entry[], wanted: Set<FactId>) {
  const stated = new Set(side.flatMap((e) => [...e.facts]));
  for (const id of wanted) {
    const { within, group } = fact(id);
    if (stated.has(id)) continue;
    const e = side.find((x) => {
      if (ALSO[slug]?.[x.row.label]?.includes(id)) return true;
      const [first] = x.facts;
      if (!within || !first || first === "cover") return false; // a cover screen's 120Hz is not the main screen's
      return (fact(first).group === group || (id === "screenGlass" && first === "materials")) && within.test(x.row.value);
    });
    e?.facts.add(id);
  }
}

function cell(p: PhoneData, side: Entry[], facts: FactId[], title: string[]): SpecPart[] {
  const mine = side.filter((e) => facts.some((id) => e.facts.has(id)));
  const parts: SpecPart[] = mine.map((e) => ({ label: e.row.label, value: e.row.value }));
  const gaps = facts.filter((id) => !mine.some((e) => e.facts.has(id)));
  for (const id of gaps) {
    const key = fact(id).factor;
    const f = key && p.factors[key];
    if (key && f && f.evidence !== "Data pending") parts.push({ label: FACTORS[key].name, value: f.value });
    else parts.push({ label: fact(id).label, value: null, optional: fact(id).optional });
  }
  // A lone value needs no name when the row title already says it.
  if (parts.length === 1 && (parts[0].value === null || sameName(title, parts[0].label ?? ""))) parts[0].label = null;
  return parts;
}

/** The spec table for two phones. `a` and `b` must already be in the page's language: both languages give the same rows. */
export function compareSpecs(a: PhoneData, b: PhoneData): ComparedRow[] {
  const ea = entries(a);
  const eb = entries(b);
  const statedBy = (side: Entry[]) => new Set(side.flatMap((e) => [...e.facts]));
  const [byA, byB] = [statedBy(ea), statedBy(eb)];
  addMentions(a.identity.slug, ea, byB);
  addMentions(b.identity.slug, eb, byA);

  // Facts stated together by any one row belong to the same table row.
  const parent = new Map<FactId, FactId>();
  const find = (id: FactId): FactId => (parent.get(id) === id ? id : find(parent.get(id)!));
  for (const e of [...ea, ...eb]) {
    const ids = [...e.facts];
    for (const id of ids) if (!parent.has(id)) parent.set(id, id);
    for (const id of ids.slice(1)) parent.set(find(id), find(ids[0]));
  }
  const sets = new Map<FactId, FactId[]>();
  for (const id of FACT_IDS) if (parent.has(id)) sets.set(find(id), [...(sets.get(find(id)) ?? []), id]);

  const rows: ComparedRow[] = [...sets.values()].map((facts) => {
    const title = titleOf(facts);
    return { group: fact(facts[0]).group, title, a: cell(a, ea, facts, title), b: cell(b, eb, facts, title) };
  });
  // A name nobody has mapped yet is still shown, on a row of its own.
  for (const [side, list] of [["a", ea], ["b", eb]] as const)
    for (const e of list) {
      if (e.facts.size) continue;
      const own: SpecPart[] = [{ label: null, value: e.row.value }];
      const none: SpecPart[] = [{ label: null, value: null }];
      rows.push({ group: e.row.group, title: [e.row.label], a: side === "a" ? own : none, b: side === "b" ? own : none });
    }
  return rows;
}

function titleOf(facts: FactId[]): string[] {
  const hit = TITLES.find(([ids]) => ids.length === facts.length && ids.every((id) => facts.includes(id)));
  return hit ? [hit[1]] : facts.map((id) => fact(id).label);
}
