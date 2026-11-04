import type { Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import { phones } from "../lib/phones.ts";
import { bestInClassSlugs } from "../lib/bestpick.ts";
import type { PhoneData } from "../lib/types.ts";

let bestSet: Set<string> | null = null;
import { PhoneCardView } from "./PhoneCardView.tsx";

/** Server-side card: localizes the phone, then renders it. Client components use PhoneCardView with pre-localized data. */
export function PhoneCard({ phone, locale, compact = false }: { phone: PhoneData; locale: Locale; compact?: boolean }) {
  return <PhoneCardView phone={localizePhone(phone, locale)} locale={locale} compact={compact} best={(bestSet ??= bestInClassSlugs(phones)).has(phone.identity.slug)} />;
}
