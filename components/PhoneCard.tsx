import type { Locale } from "../lib/i18n.ts";
import { localizePhone } from "../lib/localize.ts";
import type { PhoneData } from "../lib/types.ts";
import { PhoneCardView } from "./PhoneCardView.tsx";

/** Server-side card: localizes the phone, then renders it. Client components use PhoneCardView with pre-localized data. */
export function PhoneCard({ phone, locale, compact = false }: { phone: PhoneData; locale: Locale; compact?: boolean }) {
  return <PhoneCardView phone={localizePhone(phone, locale)} locale={locale} compact={compact} />;
}
