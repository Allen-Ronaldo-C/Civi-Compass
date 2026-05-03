import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const STORAGE_KEY = 'egai.lang';

const resources = {
  en: {
    translation: {
      "app_title": "Election Guardian AI",
      "eligibility_status": "Vote Eligibility Status",
      "user_context": "User Context",
    }
  },
  hi: {
    translation: {
      "app_title": "चुनाव एआई",
      "eligibility_status": "मतदान पात्रता स्थिति",
      "user_context": "उपयोग्त संदर्भ",
    }
  },
  ta: {
    translation: {
      "app_title": "தேர்தல் ஏஆஈ",
      "eligibility_status": "வாக்களிப்பு தகுதல் நிலை",
      "user_context": "பயனர் சூழலில்",
    }
  }
};

i18n
  .use(LanguageDetector)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag']
    }
  })
  .then(() => {
    const savedLang = localStorage.getItem(STORAGE_KEY);
    if (savedLang && ['en', 'hi', 'ta'].includes(savedLang)) {
      i18n.changeLanguage(savedLang);
    }
  });

export { i18n };
