import { useLanguage } from '../context/LanguageContext'
import { translations } from '../i18n/translations'

export function useT() {
  const { currentLang } = useLanguage()
  
  function t(key: string, vars?: Record<string, string>): string {
    const str = translations[currentLang as keyof typeof translations]?.[key as keyof typeof translations.en] 
             ?? translations['en']?.[key as keyof typeof translations.en] 
             ?? key
    
    if (!vars) return str
    
    return Object.entries(vars).reduce(
      (acc, [k, v]) => acc.replace(`{${k}}`, v), str
    )
  }
  
  return { t, lang: currentLang }
}
