"use client";

import { useState } from "react";

/** `options` must be in registry order: pair URLs always list the earlier phone first. */
export function ComparePicker({ options, a: a0, b: b0 }: { options: { slug: string; name: string }[]; a?: string; b?: string }) {
  const [a, setA] = useState(a0 ?? options[0]?.slug);
  const [b, setB] = useState(b0 ?? options[1]?.slug);
  const go = () => {
    if (!a || !b || a === b) return;
    const ia = options.findIndex((o) => o.slug === a);
    const ib = options.findIndex((o) => o.slug === b);
    const [x, y] = ia < ib ? [a, b] : [b, a];
    // Relative full-page navigation: works on any host, including when the site is served from a sub-path.
    window.location.assign(`${x}-vs-${y}/index.html`);
  };
  return (
    <form
      className="compare-picker"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <label>
        First phone
        <select value={a} onChange={(e) => setA(e.target.value)}>
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <span className="vs" aria-hidden="true">
        vs
      </span>
      <label>
        Second phone
        <select value={b} onChange={(e) => setB(e.target.value)}>
          {options.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <button className="btn" type="submit" disabled={a === b}>
        Compare
      </button>
    </form>
  );
}
