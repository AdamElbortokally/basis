// The official web domains of each brand Basis covers. Warranty pages, country product pages (data/local-buy.ts)
// and simplified-mode help pages (data/easy-modes.ts) must come from these hosts: a page anywhere else is not
// the brand's own word. Carlcare is Transsion's official after-sales service for Infinix and Tecno.
export const OFFICIAL_DOMAINS: Record<string, readonly string[]> = {
  Apple: ["apple.com"],
  Google: ["google.com", "blog.google"],
  Honor: ["honor.com"],
  Infinix: ["infinixmobility.com", "carlcare.com"],
  iQOO: ["iqoo.com"],
  Motorola: ["motorola.com"],
  Nothing: ["nothing.tech"],
  OnePlus: ["oneplus.com", "oneplus.in"],
  OPPO: ["oppo.com"],
  realme: ["realme.com"],
  Samsung: ["samsung.com"],
  Tecno: ["tecno-mobile.com", "carlcare.com"],
  vivo: ["vivo.com"],
  Xiaomi: ["mi.com", "xiaomi.com"],
};

/** True when url is https on one of the brand's official domains (or a subdomain of one). */
export function isOfficialUrl(brand: string, url: unknown): boolean {
  if (typeof url !== "string") return false;
  let u: URL;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== "https:") return false;
  return (OFFICIAL_DOMAINS[brand] ?? []).some((d) => u.hostname === d || u.hostname.endsWith("." + d));
}
