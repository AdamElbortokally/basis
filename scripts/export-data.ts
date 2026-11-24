// Writes public/data/phones.json: every published phone exactly as the site renders it.
// The Ask Basis advisor reads this file from the live site, so it always answers from
// what is actually deployed — no separate database copy to keep in sync.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";
import { PRICE_SOURCES } from "../data/price-sources.ts";
import { advisorArabicFile } from "../lib/advisor-ar.ts";
import { evidenceFile } from "../lib/evidence-file.ts";
import { followFile } from "../lib/follow-file.ts";
import { matcherPhones, matcherPhonesFor } from "../lib/phones.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "phones.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), phones }));
// The Arabic notes the advisor's Arabic prompt quotes (lib/advisor-ar.ts). A separate file, so phones.json
// stays exactly what the deployed advisor already reads.
writeFileSync(join(dirname(out), "phones-ar.json"), JSON.stringify(advisorArabicFile(phones)));
// The slim list the interactive tools (Find My Phone, Upgrade check) load once and the browser caches,
// instead of every page embedding its own copy.
writeFileSync(join(dirname(out), "matcher.json"), JSON.stringify({ phones: matcherPhones }));
// The same slim list with Arabic text (factor values, sizes) for the Arabic pages' tools.
writeFileSync(join(dirname(out), "matcher-ar.json"), JSON.stringify({ phones: matcherPhonesFor("ar") }));
// The official store pages the Supabase `prices` function reads each day for the price history.
writeFileSync(join(dirname(out), "price-sources.json"), JSON.stringify({ sources: PRICE_SOURCES }));
// Which independent tests each phone has (value and date only), for the "Tell me when it's tested" banner.
// Kept tiny: the browser downloads it only when the visitor watches a test (components/TestAlerts.tsx).
writeFileSync(join(dirname(out), "evidence.json"), JSON.stringify(evidenceFile(phones)));
// Each phone's latest changelog lines, for the "Follow this phone" banner (components/FollowAlerts.tsx),
// downloaded only when the visitor follows a phone.
writeFileSync(join(dirname(out), "follow.json"), JSON.stringify(followFile()));
console.log(`Exported ${phones.length} phones to public/data/phones.json phones-ar.json matcher.json and evidence.json, ${PRICE_SOURCES.length} price sources`);
