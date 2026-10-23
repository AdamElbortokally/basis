export const PRICE_TIERS = [
  { id: "under-800", label: "Under $800", test: (n: number | null) => n !== null && n < 800 },
  { id: "800-1099", label: "$800 – $1,099", test: (n: number | null) => n !== null && n >= 800 && n < 1100 },
  { id: "1100-plus", label: "$1,100 and up", test: (n: number | null) => n !== null && n >= 1100 },
  { id: "varies", label: "No US launch price", test: (n: number | null) => n === null },
] as const;

