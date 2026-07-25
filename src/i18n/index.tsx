"use client";

import { createContext, useContext, type ReactNode } from "react";
import en from "./en.json";
import ml from "./ml.json";

export type Language = "en" | "ml";

type TranslationContextValue = {
  lang: Language;
  t: (key: keyof typeof en) => string;
};

const TranslationContext = createContext<TranslationContextValue | null>(null);

export function I18nProvider({
  children,
  lang,
}: {
  children: ReactNode;
  lang: Language;
}) {
  const dictionary = lang === "ml" ? ml : en;
  const t = (key: keyof typeof en) => dictionary[key] ?? en[key] ?? key;

  return (
    <TranslationContext.Provider value={{ lang, t }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation(): TranslationContextValue {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error("useTranslation must be used inside I18nProvider");
  }
  return context;
}
