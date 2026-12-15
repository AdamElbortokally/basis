export const SITE = {
  name: "Basis",
  /** The distinctive public name: plain "Basis" collides with cordless office phones and a Dutch word for entry-level phones. */
  brand: "Basis Phones",
  tagline: "Technology, translated.",
  philosophy: "A specification is not the outcome. It is the starting point of the analysis.",
  /**
   * The development fallback is deliberately not a plausible public domain.
   * Production builds validate this value before generating SEO metadata.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  disclaimer:
    "Basis interprets publicly available specifications and testing. Manufacturer claims are identified as such. Missing evidence is not fabricated.",
  /**
   * Contact address for corrections and privacy requests. Leave null until a real inbox exists — never invent one.
   * The legal pages depend on it, so a production deploy fails while it is null (scripts/validate.ts).
   */
  contactEmail: "basisphonessupport@gmail.com" as string | null,
  /** Who runs Basis, as named on the legal pages. */
  operator: { name: "Adam Elbortokally", country: "Egypt" },
  /** Date the privacy policy, terms and cookie policy last changed (YYYY-MM-DD). Update it with any change to them. */
  legalUpdated: "2026-11-26",
  /**
   * Ask Basis (the AI advisor) is only shown once the backend has a GROQ_API_KEY (Groq free tier, no card).
   * Turn it on by setting NEXT_PUBLIC_ASK_BASIS=on in Vercel → Settings → Environment Variables, then redeploy.
   */
  askBasis: process.env.NEXT_PUBLIC_ASK_BASIS === "on",
  /** Price-drop notifications are on only once the push key is set (NEXT_PUBLIC_VAPID_PUBLIC_KEY); the legal pages describe them only then. */
  priceAlerts: !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
};

/**
 * A share preview (Open Graph / Twitter image), drawn at build time by lib/share-card.tsx: the site card at
 * /og.png (/ar/og.png), or a phone's or comparison's own card.png. Pages that set their own openGraph must
 * include one, or the image is dropped.
 */
export const shareImages = (url: string, alt: string) => [{ url, width: 1200, height: 630, alt, type: "image/png" }];

const ASK = SITE.askBasis ? [{ href: "/ask/", label: "Ask Basis" }] : [];

export const NAV = [
  { href: "/phones/", label: "Phones" },
  { href: "/best/", label: "Best by budget" },
  { href: "/compare/", label: "Compare" },
  { href: "/find-my-phone/", label: "Find my phone" },
  ...ASK,
  { href: "/learn/", label: "Learn" },
  { href: "/methodology/", label: "Methodology" },
];

export const FOOTER_NAV = [
  { href: "/phones/", label: "Phones" },
  { href: "/best/", label: "Best by budget" },
  { href: "/compare/", label: "Compare" },
  { href: "/vs/", label: "Popular comparisons" },
  { href: "/shortlist/", label: "Shortlist" },
  { href: "/find-my-phone/", label: "Find my phone" },
  ...ASK,
  { href: "/upgrade/", label: "Upgrade check" },
  { href: "/easy/", label: "Easy picks" },
  { href: "/translate/", label: "Spec translator" },
  { href: "/evidence/", label: "Evidence ledger" },
  { href: "/changes/", label: "What changed" },
  { href: "/methodology/", label: "Methodology" },
  { href: "/learn/", label: "Learn" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/features/", label: "Features" },
  { href: "/about/", label: "About" },
  { href: "/sources/", label: "Sources" },
  { href: "/contact/", label: "Contact" },
];

export const LEGAL_NAV = [
  { href: "/privacy/", label: "Privacy policy" },
  { href: "/terms/", label: "Terms of use" },
  { href: "/cookies/", label: "Cookie policy" },
];
