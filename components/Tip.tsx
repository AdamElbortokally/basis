"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

/** Click/tap/keyboard tooltip. Hover also opens it on pointer devices. Escape closes. */
export function Tip({
  label,
  title,
  children,
  plain = false,
  align = "left",
  ariaLabel,
}: {
  label: ReactNode;
  title?: string;
  children: ReactNode;
  plain?: boolean;
  align?: "left" | "right";
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  // A click/tap pins the tip open so hover-out doesn't close it; a second click unpins.
  const [pinned, setPinned] = useState(false);
  const id = useId();
  const close = () => {
    setOpen(false);
    setPinned(false);
  };
  const wrap = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={wrap}
      className={`tip${align === "right" ? " right" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => !pinned && setOpen(false)}
    >
      <button
        type="button"
        className={`tip-trigger${plain ? " plain" : ""}`}
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
        onClick={() => (pinned ? close() : (setPinned(true), setOpen(true)))}
      >
        {label}
      </button>
      <span id={id} className="tip-pop" role="note" hidden={!open}>
        {title ? <strong>{title}</strong> : null}
        {children}
      </span>
    </span>
  );
}
