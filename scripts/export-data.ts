// Writes public/data/phones.json: every published phone exactly as the site renders it.
// The Ask Basis advisor reads this file from the live site, so it always answers from
// what is actually deployed — no separate database copy to keep in sync.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { phones } from "../data/phones/index.ts";

const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "phones.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: new Date().toISOString(), phones }));
console.log(`Exported ${phones.length} phones to public/data/phones.json`);
