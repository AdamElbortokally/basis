"use client";

import { withoutMarks } from "../lib/bidi.ts";
import { useEffect, useId, useRef, useState } from "react";
import { t } from "../lib/i18n.ts";
import { useLocale } from "../lib/locale.tsx";

/**
 * Share the page you are on. Where the device has its own share sheet (phones, Safari, recent Chrome) it opens
 * that, so every app the visitor has is offered. Elsewhere a small menu offers the common apps and "Copy link".
 * Basis stores and sends nothing: the share links are ordinary links to the chosen app, followed only when the
 * visitor clicks one. The link shared is this page's own address, without any #fragment.
 */
export function ShareButton({ variant = "page", title }: { variant?: "page" | "footer"; title?: string }) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  const current = () => ({ url: window.location.origin + window.location.pathname + window.location.search, title: withoutMarks(title ?? document.title) });

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    // Tabbing past the last item (or anywhere outside) closes the menu, so it never stays open behind the focus.
    const leave = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next && !wrap.current?.contains(next)) setOpen(false);
    };
    const el = wrap.current;
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    el?.addEventListener("focusout", leave);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
      el?.removeEventListener("focusout", leave);
    };
  }, [open]);

  async function onClick() {
    if (open) return setOpen(false);
    const { url, title: name } = current();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === "AbortError") return; // the visitor closed the sheet
      }
    }
    setCopied(false);
    setOpen(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(current().url);
      setCopied(true);
    } catch {
      // Clipboard blocked: the address is in the bar, and the app links above still work.
    }
  }

  const { url, title: name } = typeof window === "undefined" ? { url: "", title: "" } : open ? current() : { url: "", title: "" };
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(`${name} ${url}`);
  const targets = [
    { id: "whatsapp", label: "WhatsApp", href: `https://wa.me/?text=${text}` },
    { id: "telegram", label: "Telegram", href: `https://t.me/share/url?url=${u}&text=${encodeURIComponent(name)}` },
    { id: "x", label: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${encodeURIComponent(name)}` },
    { id: "facebook", label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { id: "email", label: t(locale, "Email"), href: `mailto:?subject=${encodeURIComponent(name)}&body=${text}` },
  ];

  return (
    <span className={`share-wrap is-${variant}`} ref={wrap}>
      <button ref={button} type="button" className="share-btn" aria-expanded={open} aria-controls={open ? menuId : undefined} onClick={onClick}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
          <path d="M8 1.5v8M4.8 4.5 8 1.3l3.2 3.2M3 7.5v5.2c0 .5.4.8.8.8h8.4c.5 0 .8-.3.8-.8V7.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t(locale, "Share")}
      </button>
      {open ? (
        // A <span>, not a <div>: the button sits inside a <p> on phone pages, where a block element is invalid.
        <span className="share-menu" id={menuId} role="group" aria-label={t(locale, "Share this page")}>
          {targets.map((x) => (
            <a key={x.id} href={x.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
              {x.label}
            </a>
          ))}
          <button type="button" onClick={copy}>
            {copied ? t(locale, "Link copied") : t(locale, "Copy link")}
          </button>
          <span className="visually-hidden" role="status">
            {copied ? t(locale, "Link copied") : ""}
          </span>
        </span>
      ) : null}
    </span>
  );
}
