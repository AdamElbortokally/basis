export const PRICE_TIERS = [
  { id: "under-400", label: "Under $400", test: (n: number | null) => n !== null && n < 400 },
  { id: "400-799", label: "$400 – $799", test: (n: number | null) => n !== null && n >= 400 && n < 800 },
  { id: "800-1099", label: "$800 – $1,099", test: (n: number | null) => n !== null && n >= 800 && n < 1100 },
  { id: "1100-plus", label: "$1,100 and up", test: (n: number | null) => n !== null && n >= 1100 },
  { id: "varies", label: "No US launch price", test: (n: number | null) => n === null },
] as const;
