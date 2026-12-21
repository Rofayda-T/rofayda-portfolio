"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { content, LANGS, type Lang, type Locale } from "./content";

interface I18n { lang: Lang; t: Locale; setLang: (l: Lang) => void }
const I18nContext = createContext<I18n | null>(null);
const STORAGE_KEY = "rt-lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  // Restore the visitor's last choice (English is the default for everyone else).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (saved && LANGS.includes(saved)) setLangState(saved);
    } catch {}
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = content.locales[lang].dir;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(STORAGE_KEY, l); } catch {}
  }, []);

  return <I18nContext.Provider value={{ lang, t: content.locales[lang], setLang }}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>");
  return ctx;
}
