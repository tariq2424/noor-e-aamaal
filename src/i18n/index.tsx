// language switch (Hindi / English). Sirf screen ke shabd badalte hain, data nahi

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode, useEffect } from "react";
import { hi, type Dictionary } from "./hi";
import { en } from "./en";

export type Language = "hi" | "en";

const dictionaries: Record<Language, Dictionary> = { hi, en };
const STORAGE_KEY = "noor-language";

function readSavedLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "hi") return saved;
  } catch {
    // storage band ho to default
  }
  return "en";
}

interface I18nValue {
  language: Language;
  t: Dictionary;
  setLanguage: (lang: Language) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(readSavedLanguage);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // save na ho to bhi is session me chalegi
    }
  }, []);

  // lang aur tab title set karo (Hindi font aur screen reader ke liye)
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = dictionaries[language].appName;
  }, [language]);

  const value = useMemo(() => ({ language, t: dictionaries[language], setLanguage }), [language, setLanguage]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n ko I18nProvider ke andar use karein");
  return ctx;
}
