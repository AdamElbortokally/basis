import type { PhoneData } from "./types.ts";

/** "Google Pixel 10a", but "Xiaomi 17 Ultra" rather than "Xiaomi Xiaomi 17 Ultra" when the model already carries the brand. */
export function fullName(p: PhoneData) {
  const { brand, model } = p.identity;
  return model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`;
}
