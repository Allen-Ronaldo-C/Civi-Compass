import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { type SupportedLanguage, t, getStoredLanguage, setStoredLanguage, translateDynamicContent } from '../lib/translations';

interface TranslationContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: string) => string;
  translateContent: (text: string) => Promise<string>;
  isRTL: boolean;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

interface TranslationProviderProps {
  children: ReactNode;
}

export function TranslationProvider({ children }: TranslationProviderProps) {
  const [language, setLanguageState] = useState<SupportedLanguage>('en');
  const [isRTL, setIsRTL] = useState(false);

  // Load stored language on mount
  useEffect(() => {
    const storedLang = getStoredLanguage();
    setLanguageState(storedLang);
    
    // Update document language and direction
    document.documentElement.lang = storedLang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
  }, []);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    setStoredLanguage(lang);
    
    // Update document language
    document.documentElement.lang = lang;
    
    // Some languages might be RTL (add more as needed)
    const rtlLanguages = ['ar', 'he', 'fa'];
    setIsRTL(rtlLanguages.includes(lang));
    document.documentElement.dir = rtlLanguages.includes(lang) ? 'rtl' : 'ltr';
  };

  const translateContent = async (text: string): Promise<string> => {
    if (language === 'en') return text;
    return translateDynamicContent(text, language);
  };

  const value: TranslationContextType = {
    language,
    setLanguage,
    t: (key: string) => t(key, language),
    translateContent,
    isRTL,
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}

// Hook for components that need translation with automatic content translation
export function useTranslatedContent(content: string) {
  const { translateContent, language } = useTranslation();
  const [translatedContent, setTranslatedContent] = useState(content);

  useEffect(() => {
    let isMounted = true;

    const translate = async () => {
      if (language !== 'en' && content.trim()) {
        try {
          const translated = await translateContent(content);
          if (isMounted) {
            setTranslatedContent(translated);
          }
        } catch (error) {
          console.error('Content translation failed:', error);
          // Keep original content if translation fails
        }
      } else {
        setTranslatedContent(content);
      }
    };

    translate();

    return () => {
      isMounted = false;
    };
  }, [content, language]);

  return translatedContent;
}
