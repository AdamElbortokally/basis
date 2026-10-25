// Writes public/data/phones.json: every published phone exactly as the site renders it.
// The Ask Basis advisor reads this file from the live site, so it always answers from
// what is actually deployed — no separate database copy to keep in sync.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";
import { matcherPhones } from "../lib/phones.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "phones.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), phones }));
// The slim list the interactive tools (Find My Phone, Upgrade check) load once and the browser caches,
// instead of every page embedding its own copy.
writeFileSync(join(dirname(out), "matcher.json"), JSON.stringify({ phones: matcherPhones }));
console.log(`Exported ${phones.length} phones to public/data/phones.json and matcher.json`);
