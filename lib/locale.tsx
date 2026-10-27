"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "./i18n.ts";

// Client components read the page language from here; server components receive it as a prop.
const LocaleContext = createContext<Locale>("en");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export const useLocale = () => useContext(LocaleContext);
