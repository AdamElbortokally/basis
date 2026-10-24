"use client";


type Option = { slug: string; name: string };

/** Two phone selects for the live comparison. */
export function PhoneSelects({
  options,
  a,
  b,
  onChange,
}: {
  options: Option[];
  a: string;
  b: string;
  onChange: (a: string, b: string) => void;
}) {
  return (
    <>
      <label>
        First phone
        <select value={a} onChange={(e) => onChange(e.target.value, b)}>
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="vs swap"
        onClick={() => onChange(b, a)}
        aria-label="Swap the two phones"
        title="Swap"
      >
        vs ⇄
      </button>
      <label>
        Second phone
        <select value={b} onChange={(e) => onChange(a, e.target.value)}>
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

/** Address of the live comparison for two phones, worked out from where we are now so it works on any host or sub-path. */
export function compareHref(a: string, b: string) {
  const query = `?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`;
  // During the static build there is no browser: use the plain site path.
  if (typeof window === "undefined") return `/compare/${query}`;
  const path = window.location.pathname;
  const i = path.lastIndexOf("/compare/");
  const base = i >= 0 ? path.slice(0, i + "/compare/".length) : path.replace(/[^/]*$/, "") + "compare/";
  const portable = /\.html$/.test(path); // the single-folder "portable" build links to index.html files
  return `${base}${portable ? "index.html" : ""}${query}`;
}
