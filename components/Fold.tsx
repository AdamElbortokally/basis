import type { ReactNode } from "react";

/**
 * A part of the phone page that is closed on phones and always open on computers. Native <details>, so it opens without
 * JavaScript and its content is always in the page; app/pages.css shows the content on wide screens without the summary.
 * components/FoldLinks.tsx opens the right one when a link points inside it.
 */
export function Fold({ title, hint, small, children }: { title: string; hint?: string; small?: boolean; children: ReactNode }) {
  return (
    <details className={small ? "fold fold-small" : "fold"}>
      <summary>
        <b>{title}</b>
        {hint ? <small>{hint}</small> : null}
        <i aria-hidden="true">+</i>
      </summary>
      {children}
    </details>
  );
}
