// Zabaan badalne ka intezaam. Sirf Hindi (default) aur English hain.
// Zabaan badalne se saved record par koi asar nahi padta, sirf screen ke shabd badalte hain.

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
    // Storage band ho to default Hindi.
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
      // Save na ho paye to bhi is session mein zabaan badli rehti hai.
    }
  }, []);

  // Shuru mein bhi aur zabaan badalne par bhi: page ki lang aur tab ka naam sahi rahe (Hindi font aur screen reader ke liye)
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
