// Price ranges by US launch price. `min`/`max` (USD, max exclusive) let the labels be shown in the visitor's
// currency (tierLabel in lib/prices.ts); the ranges themselves always follow the US launch price.
export const PRICE_TIERS = [
  { id: "under-400", label: "Under $400", min: null, max: 400, test: (n: number | null) => n !== null && n < 400 },
  { id: "400-799", label: "$400 – $799", min: 400, max: 800, test: (n: number | null) => n !== null && n >= 400 && n < 800 },
  { id: "800-1099", label: "$800 – $1,099", min: 800, max: 1100, test: (n: number | null) => n !== null && n >= 800 && n < 1100 },
  { id: "1100-plus", label: "$1,100 and up", min: 1100, max: null, test: (n: number | null) => n !== null && n >= 1100 },
  { id: "varies", label: "No US launch price", min: null, max: null, test: (n: number | null) => n === null },
] as const;
