"use client";

import { useState } from "react";
import { pairSlugFor } from "../lib/pairs.ts";

type Option = { slug: string; name: string };

/** Two phone selects. Shared by the live comparison and the "compare a different pair" form. */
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

/** URL of a comparison page, worked out from where we are now so it works on any host or sub-path. */
export function compareHref(a: string, b: string) {
  // During the static build there is no browser: use the plain site path.
  if (typeof window === "undefined") return `/compare/${pairSlugFor(a, b)}/`;
  const path = window.location.pathname;
  const i = path.lastIndexOf("/compare/");
  const base = i >= 0 ? path.slice(0, i + "/compare/".length) : path.replace(/[^/]*$/, "") + "compare/";
  const portable = /\.html$/.test(path); // the single-folder "portable" build links to index.html files
  return `${base}${pairSlugFor(a, b)}/${portable ? "index.html" : ""}`;
}

/** Used on a comparison page: choose two phones and go to their comparison. */
export function ComparePicker({ options, a: a0, b: b0 }: { options: Option[]; a?: string; b?: string }) {
  const [a, setA] = useState(a0 ?? options[0]?.slug ?? "");
  const [b, setB] = useState(b0 ?? options[1]?.slug ?? "");
  const same = a === b;
  return (
    <form
      className="compare-picker"
      onSubmit={(e) => {
        e.preventDefault();
        if (a && b && !same) window.location.assign(compareHref(a, b));
      }}
    >
      <PhoneSelects
        options={options}
        a={a}
        b={b}
        onChange={(x, y) => {
          setA(x);
          setB(y);
        }}
      />
      <button className="btn" type="submit" disabled={same}>
        Compare
      </button>
      {same ? <p className="warnline picker-note">Choose two different phones.</p> : null}
    </form>
  );
}
