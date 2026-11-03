import { PHONE_PHOTOS, type PhonePhoto } from "../data/phone-photos.ts";

const BY_SLUG = new Map(PHONE_PHOTOS.map((p) => [p.slug, p]));

/** The openly licensed photo for a phone, or undefined (the page then shows the generated illustration). */
export function photoFor(slug: string): PhonePhoto | undefined {
  return BY_SLUG.get(slug);
}
