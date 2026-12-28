export type PhoneOption = { slug: string; name: string; brand: string };

/**
 * The options of a phone <select>, grouped by brand: 107 phones in one flat list were hard to scan. Brands are in the
 * library filter's order; inside a brand the phones keep the order they are given in. Brand names are
 * written in Latin letters in both languages, as everywhere else on the site.
 */
export function PhoneOptions({ phones }: { phones: PhoneOption[] }) {
  return [...new Set(phones.map((p) => p.brand))].sort().map((brand) => (
    <optgroup key={brand} label={brand}>
      {phones
        .filter((p) => p.brand === brand)
        .map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
    </optgroup>
  ));
}
