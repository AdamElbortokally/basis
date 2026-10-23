export const SITE = {
  name: "Basis",
  tagline: "Technology, translated.",
  philosophy: "A specification is not the outcome. It is the starting point of the analysis.",
  /**
   * The development fallback is deliberately not a plausible public domain.
   * Production builds validate this value before generating SEO metadata.
   */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  disclaimer:
    "Basis interprets publicly available specifications and testing. Manufacturer claims are identified as such. Missing evidence is not fabricated.",
  /** Contact address for corrections. Leave null until a real inbox exists — never invent one. */
  contactEmail: null as string | null,
};

export const NAV = [
  { href: "/phones/", label: "Phones" },
  { href: "/compare/", label: "Compare" },
  { href: "/find-my-phone/", label: "Find My Phone" },
  { href: "/methodology/", label: "Methodology" },
];

export const FOOTER_NAV = [
  { href: "/phones/", label: "Phones" },
  { href: "/compare/", label: "Compare" },
  { href: "/find-my-phone/", label: "Find My Phone" },
  { href: "/methodology/", label: "Methodology" },
  { href: "/glossary/", label: "Glossary" },
  { href: "/about/", label: "About" },
  { href: "/sources/", label: "Sources" },
  { href: "/contact/", label: "Contact" },
];
