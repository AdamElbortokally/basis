"use client";

import { useEffect } from "react";

/**
 * Opens the closed parts of a phone page (components/Fold.tsx) when a link or the address points inside one. Newer
 * browsers do this themselves for an address; this covers the rest, and a second tap on the same link. On wide screens
 * every fold is opened, for browsers that can't show a closed one's content with CSS alone.
 */
export function FoldLinks() {
  useEffect(() => {
    const reveal = (hash: string) => {
      const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      let opened = false;
      for (let d = el?.closest<HTMLDetailsElement>("details.fold"); d; d = d.parentElement?.closest<HTMLDetailsElement>("details.fold"))
        if (!d.open) opened = d.open = true;
      if (el && opened) el.scrollIntoView();
    };
    const wide = matchMedia("(min-width:761px)");
    const openAll = () => {
      if (wide.matches) document.querySelectorAll<HTMLDetailsElement>("details.fold").forEach((d) => (d.open = true));
    };
    const onHash = () => reveal(location.hash);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (a) reveal(a.hash);
    };
    openAll();
    onHash();
    wide.addEventListener("change", openAll);
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      wide.removeEventListener("change", openAll);
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, []);
  return null;
}
