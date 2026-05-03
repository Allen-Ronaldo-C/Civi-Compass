export type SupportedLanguage = "en" | "hi" | "ta";

export interface TranslationNode {
  [key: string]: string | TranslationNode;
}

export interface StaticTranslations {
  en: TranslationNode;
  hi: TranslationNode;
  ta: TranslationNode;
}

// Static UI translations (no API needed)
export const staticTranslations: StaticTranslations = {
  en: {
    app: {
      title: "Vote Simulator AI",
      subtitle: "Practice voting decisions with confidence",
      loading: "Loading...",
      error: "Error",
      retry: "Retry",
      back: "Back",
      next: "Next",
      continue: "Continue",
      start: "Start",
      reset: "Reset",
      close: "Close",
      save: "Save",
      cancel: "Cancel",
      confirm: "Confirm",
      success: "Success",
      warning: "Warning",
      info: "Info",
    },
    nav: {
      choosePath: "Choose Your Path",
      startSimulation: "Start Simulation",
      progress: "Progress",
      backToHome: "Back to Home",
      loading: "Loading...",
      retry: "Retry",
      goBack: "Go Back",
      connectionIssue: "Connection issue. Retrying...",
    },
    header: {
      language: "Language",
      overallProgress: "Overall Progress",
      darkMode: "Dark mode",
      lightMode: "Light mode",
      highContrast: "High Contrast",
      voiceGuidance: "Voice Guidance",
    },
    home: {
      title: "Interactive Voting Simulations",
      description: "Train for real voting situations with guided decisions and practical tips.",
      recommended: "Recommended for you",
      getStarted: "Get Started",
    },
    simulations: {
      firstTime: {
        title: "First-Time Voter",
        description: "Learn the full process from registration to successful vote confirmation.",
      },
      lostId: {
        title: "Lost Voter ID",
        description: "Discover accepted alternatives and provisional ballot options.",
      },
      moved: {
        title: "Recently Moved",
        description: "Handle address updates and constituency transfer steps safely.",
      },
    },
    runner: {
      chooseAction: "Choose your next action",
      helpfulTip: "Helpful Tip",
      step: "Step",
      simulationComplete: "Simulation Complete!",
      successMessage: "Great work! You navigated this scenario successfully.",
      reconnecting: "Reconnecting...",
      weReConnecting: "We're reconnecting… please wait",
    },
    impacts: {
      positive: "Positive",
      neutral: "Neutral",
      caution: "Caution",
      good: "Good",
      risky: "Risky",
      incorrect: "Incorrect",
    },
    labels: {
      guest: "Guest",
      scenarioProgress: "Scenario Progress",
      overallCompletion: "Overall Completion",
      readTip: "Read tip",
      readinessScore: "Readiness Score",
      journeyAnalysis: "Journey Analysis",
      perfectExecution: "Perfect execution! No mistakes.",
    },
    accessibility: {
      skipToContent: "Skip to content",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      previousStep: "Previous step",
      nextStep: "Next step",
      chooseOption: "Choose option",
    },
    gamification: {
      points: "Points",
      badges: "Badges",
      achievements: "Achievements",
      level: "Level",
      progress: "Progress",
      unlocked: "Unlocked",
      completed: "Completed",
    },
  },
  hi: {
    app: {
      title: "वोट सिम्युलेटर AI",
      subtitle: "आत्मविश्वास के साथ मतदान निर्णयों का अभ्यास करें",
      loading: "लोड हो रहा है...",
      error: "त्रुटि",
      retry: "पुनः प्रयास",
      back: "वापस",
      next: "अगला",
      continue: "जारी रखें",
      start: "शुरू करें",
      reset: "रीसेट",
      close: "बंद करें",
      save: "सहेजें",
      cancel: "रद्द करें",
      confirm: "पुष्टि करें",
      success: "सफलता",
      warning: "चेतावनी",
      info: "जानकारी",
    },
    nav: {
      choosePath: "अपना मार्ग चुनें",
      startSimulation: "सिमुलेशन शुरू करें",
      progress: "प्रगति",
      backToHome: "होम पर वापस जाएं",
      loading: "लोड हो रहा है...",
      retry: "पुनः प्रयास",
      goBack: "पीछे जाएं",
      connectionIssue: "कनेक्शन समस्या। पुनः प्रयास किया जा रहा है...",
    },
    header: {
      language: "भाषा",
      overallProgress: "कुल प्रगति",
      darkMode: "डार्क मोड",
      lightMode: "लाइट मोड",
      highContrast: "उच्च कंट्रास्ट",
      voiceGuidance: "वॉयस गाइडेंस",
    },
    home: {
      title: "इंटरैक्टिव मतदान सिमुलेशन",
      description: "मार्गदर्शित निर्णयों और व्यावहारिक सुझावों से वास्तविक स्थितियों का अभ्यास करें।",
      recommended: "आपके लिए सुझाया गया",
      getStarted: "शुरू करें",
    },
    simulations: {
      firstTime: {
        title: "पहली बार मतदाता",
        description: "पंजीकरण से लेकर सफल मतदान पुष्टि तक पूरी प्रक्रिया सीखें।",
      },
      lostId: {
        title: "मतदाता पहचान पत्र खो गया",
        description: "स्वीकार्य वैकल्पिक पहचान और प्रावधिक मतपत्र विकल्प जानें।",
      },
      moved: {
        title: "हाल ही में स्थानांतरित",
        description: "पते और निर्वाचन क्षेत्र परिवर्तन को सही तरीके से संभालें।",
      },
    },
    runner: {
      chooseAction: "अपना अगला कदम चुनें",
      helpfulTip: "उपयोगी सुझाव",
      step: "चरण",
      simulationComplete: "सिमुलेशन पूर्ण!",
      successMessage: "बहुत बढ़िया! आपने इस स्थिति को सफलतापूर्वक पूरा किया।",
      reconnecting: "पुनः कनेक्ट हो रहा है...",
      weReConnecting: "हम पुनः कनेक्ट हो रहे हैं... कृपया प्रतीक्षा करें",
    },
    impacts: {
      positive: "सकारात्मक",
      neutral: "तटस्थ",
      caution: "सावधानी",
      good: "अच्छा",
      risky: "जोखमी",
      incorrect: "गलत",
    },
    labels: {
      guest: "अतिथि",
      scenarioProgress: "परिदृश्य प्रगति",
      overallCompletion: "कुल पूर्णता",
      readTip: "सुझाव पढ़ें",
      readinessScore: "तत्परता स्कोर",
      journeyAnalysis: "यात्रा विश्लेषण",
      perfectExecution: "उत्तम निष्पादन! कोई गलती नहीं।",
    },
    accessibility: {
      skipToContent: "सामग्री पर जाएं",
      openMenu: "मेनू खोलें",
      closeMenu: "मेनू बंद करें",
      previousStep: "पिछला चरण",
      nextStep: "अगला चरण",
      chooseOption: "विकल्प चुनें",
    },
    gamification: {
      points: "अंक",
      badges: "बैज",
      achievements: "उपलब्धियां",
      level: "स्तर",
      progress: "प्रगति",
      unlocked: "अनलॉक हो गया",
      completed: "पूर्ण हुआ",
    },
  },
  ta: {
    app: {
      title: "வோட் சிமுலேட்டர் AI",
      subtitle: "நம்பிக்கையுடன் வாக்களிப்பு முடிவுகளை பயிற்சி செய்யுங்கள்",
      loading: "ஏற்றப்படுகிறது...",
      error: "பிழை",
      retry: "மீண்டும் முயற்சி",
      back: "முன்பு",
      next: "அடுத்து",
      continue: "தொடரவும்",
      start: "தொடங்கு",
      reset: "மீட்டமை",
      close: "மூடு",
      save: "சேமி",
      cancel: "ரத்து",
      confirm: "உறுதிப்படுத்து",
      success: "வெற்றி",
      warning: "எச்சரிக்கை",
      info: "தகவல்",
    },
    nav: {
      choosePath: "உங்கள் பாதையை தேர்ந்தெடுக்கவும்",
      startSimulation: "சிமுலேஷனை தொடங்கு",
      progress: "முன்னேற்றம்",
      backToHome: "முகப்புக்கு திரும்பு",
      loading: "ஏற்றப்படுகிறது...",
      retry: "மீண்டும் முயற்சி",
      goBack: "பின் செல்லுங்கள்",
      connectionIssue: "இணைப்பு சிக்கல். மீண்டும் முயற்சி செய்யப்படுகிறது...",
    },
    header: {
      language: "மொழி",
      overallProgress: "ஒட்டுமொத்த முன்னேற்றம்",
      darkMode: "இருண்ட பயன்முறை",
      lightMode: "ஒளி பயன்முறை",
      highContrast: "அதிக மாறுபாடு",
      voiceGuidance: "குரல் வழிகாட்டுதல்",
    },
    home: {
      title: "ஊடாடும் வாக்களிப்பு சிமுலேஷன்கள்",
      description: "வழிகாட்டப்பட்ட முடிவுகள் மற்றும் நடைமுறை ஆலோசனைகளுடன் உண்மையான வாக்களிப்பு சூழ்நிலைகளுக்கு பயிற்சி பெறுங்கள்.",
      recommended: "உங்களுக்கு பரிந்துரைக்கப்பட்டது",
      getStarted: "தொடங்குங்கள்",
    },
    simulations: {
      firstTime: {
        title: "முதல் முறை வாக்காளர்",
        description: "பதிவு செய்வதிலிருந்து வெற்றிகரமான வாக்களிப்பு உறுதிப்படுத்தல் வரை முழு செயல்முறையையும் கற்றுக்கொள்ளுங்கள்.",
      },
      lostId: {
        title: "வாக்காளர் அடையாள அட்டை தொலைந்தது",
        description: "ஏற்றுக்கொள்ளப்பட்ட மாற்று அடையாளங்கள் மற்றும் தற்காலிக வாக்குச்சீட்டு விருப்பங்களைக் கண்டறியவும்.",
      },
      moved: {
        title: "சமீபத்தில் இடம் பெயர்ந்தது",
        description: "முகவரி புதுப்பிப்புகள் மற்றும் தொகுதி மாற்றம் படிகளை பாதுகாப்பாக கையாளுங்கள்.",
      },
    },
    runner: {
      chooseAction: "உங்கள் அடுத்த செயலை தேர்ந்தெடுக்கவும்",
      helpfulTip: "பயனுள்ள குறிப்பு",
      step: "படி",
      simulationComplete: "சிமுலேஷன் முடிந்தது!",
      successMessage: "அருமை! நீங்கள் இந்த காட்சியை வெற்றிகரமாக சென்றீர்கள்.",
      reconnecting: "மீண்டும் இணைக்கிறது...",
      weReConnecting: "நாங்கள் மீண்டும் இணைக்கிறோம்... தயவுசெய்து காத்திருங்கள்",
    },
    impacts: {
      positive: "நேர்மறை",
      neutral: "நடுநிலை",
      caution: "ஜாக்கிரதை",
      good: "நல்ல",
      risky: "ஆபத்தான",
      incorrect: "தவறான",
    },
    labels: {
      guest: "விருந்தினர்",
      scenarioProgress: "காட்சி முன்னேற்றம்",
      overallCompletion: "ஒட்டுமொத்த முடித்தல்",
      readTip: "குறிப்பை படிக்கவும்",
      readinessScore: "தயார் நிலை மதிப்பெண்",
      journeyAnalysis: "பயண பகுப்பாய்வு",
      perfectExecution: "சரியான செயலாக்கம்! தவறுகள் இல்லை.",
    },
    accessibility: {
      skipToContent: "உள்ளடக்கத்திற்கு செல்லவும்",
      openMenu: "மெனுவை திறக்கவும்",
      closeMenu: "மெனுவை மூடவும்",
      previousStep: "முந்தைய படி",
      nextStep: "அடுத்த படி",
      chooseOption: "விருப்பத்தை தேர்ந்தெடுக்கவும்",
    },
    gamification: {
      points: "புள்ளிகள்",
      badges: "பேஜ்கள்",
      achievements: "சாதனைகள்",
      level: "நிலை",
      progress: "முன்னேற்றம்",
      unlocked: "திறக்கப்பட்டது",
      completed: "முடிந்தது",
    },
  },
};

// Helper function to get nested translation values
export function getNestedTranslation(obj: TranslationNode, path: string): string {
  const keys = path.split('.');
  let current: TranslationNode | string = obj;
  
  for (const key of keys) {
    if (typeof current === 'string') {
      return current; // Return early if we hit a string
    }
    if (current[key] === undefined) {
      return path; // Return the key if not found
    }
    current = current[key];
  }
  
  return typeof current === 'string' ? current : path;
}

// Main translation function
export function t(key: string, language: SupportedLanguage = 'en'): string {
  const translations = staticTranslations[language];
  return getNestedTranslation(translations, key);
}

// Dynamic content translation cache
export interface TranslationCache {
  [key: string]: {
    [lang: string]: string;
  };
}

export const translationCache: TranslationCache = {};

// Dynamic content translation (API-based, cached)
export async function translateDynamicContent(
  text: string,
  targetLanguage: SupportedLanguage,
  sourceLanguage: SupportedLanguage = 'en'
): Promise<string> {
  // Return original text if target is English
  if (targetLanguage === 'en' || sourceLanguage === targetLanguage) {
    return text;
  }

  const cacheKey = text.substring(0, 100); // Use first 100 chars as cache key
  const cached = translationCache[cacheKey]?.[targetLanguage];
  
  if (cached) {
    return cached;
  }

  try {
    // For now, return original text (in production, integrate with translation API)
    // This prevents breaking the app while translation service is being set up
    console.log(`[Translation] Would translate "${text}" to ${targetLanguage}`);
    return text;
  } catch (error) {
    console.error('Translation failed:', error);
    return text; // Fallback to original text
  }
}

// Language detection and persistence
export const LANGUAGE_STORAGE_KEY = 'vsa.language';

export function getStoredLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && ['en', 'hi', 'ta'].includes(stored)) {
      return stored as SupportedLanguage;
    }
  } catch (error) {
    console.warn('Failed to read language from localStorage:', error);
  }
  
  // Fallback to browser language
  const browserLang = navigator.language.split('-')[0];
  return ['en', 'hi', 'ta'].includes(browserLang) ? browserLang as SupportedLanguage : 'en';
}

export function setStoredLanguage(language: SupportedLanguage): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.warn('Failed to save language to localStorage:', error);
  }
}
