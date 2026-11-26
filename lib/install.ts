"use client";

// "Install as app". Basis is a plain website with a web app manifest (public/manifest.webmanifest, and
// public/ar/ for the Arabic app); installing only adds it to the Home Screen or app list and opens it
// without the browser's address bar. It stores nothing, and the same pages load from the network as before.
//
// How each browser offers it:
//  - Chrome, Edge, Samsung Internet (Android and desktop) fire `beforeinstallprompt` once, early in the
//    page load. INSTALL_INIT (inlined in <head>) keeps that event so the menu's button can show the
//    browser's own install dialog later, and announces it with the `basis-install` event.
//  - Safari on iPhone and iPad has no install event: the visitor uses Share › Add to Home Screen, so the
//    menu shows those steps instead. On iPhone, web notifications (price-drop alerts) only work once the
//    site is opened from the Home Screen.
//  - Elsewhere (Firefox, desktop Safari) nothing is shown.
import { useEffect, useState } from "react";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
declare global {
  interface Window {
    __basisInstall?: InstallPrompt | null;
  }
}

/** True when the page is open as an installed app (any browser). */
export function isInstalled() {
  if (typeof window === "undefined") return false;
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
}

/** iPhone or iPad Safari, where Add to Home Screen is the only way (iPadOS reports itself as a Mac). */
export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export type InstallWay = "none" | "prompt" | "ios";

/** Which way this browser offers installing, if any. "none" before the page has loaded in the browser. */
export function useInstall(): { way: InstallWay; install: () => Promise<boolean> } {
  const [way, setWay] = useState<InstallWay>("none");
  useEffect(() => {
    const update = () => setWay(isInstalled() ? "none" : window.__basisInstall ? "prompt" : isIOS() ? "ios" : "none");
    update();
    addEventListener("basis-install", update);
    return () => removeEventListener("basis-install", update);
  }, []);
  async function install() {
    const e = window.__basisInstall;
    if (!e) return false;
    await e.prompt();
    const { outcome } = await e.userChoice;
    // The browser's offer can be used once; a fresh one comes with a later page load if it was dismissed.
    window.__basisInstall = null;
    setWay("none");
    return outcome === "accepted";
  }
  return { way, install };
}
