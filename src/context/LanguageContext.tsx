import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SupportedLanguage, TranslationTree } from "../translations";
import { translations } from "../translations";

interface LanguageContextValue {
  currentLang: SupportedLanguage;
  setCurrentLang: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);
const LANGUAGE_KEY = "vote.ai.language";

function getNestedValue(obj: TranslationTree, path: string): string | null {
  const chunks = path.split(".");
  let cur: string | TranslationTree | undefined = obj;
  for (const chunk of chunks) {
    if (!cur || typeof cur === "string" || !(chunk in cur)) return null;
    cur = cur[chunk] as string | TranslationTree;
  }
  return typeof cur === "string" ? cur : null;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentLang, setCurrentLangState] = useState<SupportedLanguage>(() => {
    const cached = localStorage.getItem(LANGUAGE_KEY);
    if (cached === "en" || cached === "hi" || cached === "ta") return cached;
    return "en";
  });

  // Load fonts dynamically based on language
  useEffect(() => {
    const fontMap = {
      hi: 'Noto+Sans+Devanagari:wght@400;600;700',
      ta: 'Noto+Sans+Tamil:wght@400;600;700',
      en: null
    };
    
    // Remove existing language font
    const existing = document.getElementById('lang-font');
    if (existing) existing.remove();
    
    // Add new font if needed
    if (fontMap[currentLang]) {
      const link = document.createElement('link');
      link.id = 'lang-font';
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?family=${fontMap[currentLang]}&display=swap`; 
      document.head.appendChild(link);
    }
    
    // Update document lang attribute
    document.documentElement.lang = currentLang;
    
    // Update body font family
    const fontFamily = currentLang === 'hi' ? 'Noto Sans Devanagari, sans-serif' 
                      : currentLang === 'ta' ? 'Noto Sans Tamil, sans-serif'
                      : 'Outfit, sans-serif';
    document.body.style.fontFamily = fontFamily;
  }, [currentLang]);

  const setCurrentLang = useCallback((lang: SupportedLanguage) => {
    setCurrentLangState(lang);
    localStorage.setItem(LANGUAGE_KEY, lang);
  }, []);

  useEffect(() => {
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  const t = useCallback(
    (key: string) => {
      const local = getNestedValue(translations[currentLang], key);
      const fallback = getNestedValue(translations.en, key);
      const out = local || fallback || key;
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.log("[Translation output]", { lang: currentLang, key, value: out });
      }
      return out;
    },
    [currentLang]
  );

  const value = useMemo(
    () => ({ currentLang, setCurrentLang, t }),
    [currentLang, setCurrentLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}

export const LanguageSwitcher: React.FC = () => {
  const { currentLang, setCurrentLang } = useLanguage();
  return (
    <select
      value={currentLang}
      onChange={(e) => setCurrentLang(e.target.value as SupportedLanguage)}
      className="language-select"
      aria-label="Language selector"
    >
      <option value="en">EN</option>
      <option value="hi">HI</option>
      <option value="ta">TA</option>
    </select>
  );
};
