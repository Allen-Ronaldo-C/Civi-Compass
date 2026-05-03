export type SupportedLanguage = "en" | "hi" | "ta";

export type TranslationTree = {
  [key: string]: string | TranslationTree;
};

export const translations: Record<SupportedLanguage, TranslationTree> = {
  en: {
    app: {
      title: "Vote Simulator AI",
      subtitle: "Practice voting decisions with confidence",
    },
    nav: {
      choosePath: "Choose Your Path",
      startSimulation: "Start Simulation",
      progress: "Progress",
      back: "Back",
      continue: "Continue",
      reset: "Reset",
      completed: "Completed",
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
    },
    home: {
      title: "Interactive Voting Simulations",
      description: "Train for real voting situations with guided decisions and practical tips.",
      recommended: "Recommended for you",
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
    },
    impacts: {
      positive: "Positive",
      neutral: "Neutral",
      caution: "Caution",
    },
    labels: {
      guest: "Guest",
      scenarioProgress: "Scenario Progress",
      overallCompletion: "Overall Completion",
      readTip: "Read tip",
    },
  },
  hi: {
    app: {
      title: "वोट सिम्युलेटर AI",
      subtitle: "आत्मविश्वास के साथ मतदान निर्णयों का अभ्यास करें",
    },
    nav: {
      choosePath: "अपना मार्ग चुनें",
      startSimulation: "सिमुलेशन शुरू करें",
      progress: "प्रगति",
      back: "वापस",
      continue: "जारी रखें",
      reset: "रीसेट",
      completed: "पूर्ण",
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
    },
    home: {
      title: "इंटरैक्टिव मतदान सिमुलेशन",
      description: "मार्गदर्शित निर्णयों और व्यावहारिक सुझावों से वास्तविक स्थितियों का अभ्यास करें।",
      recommended: "आपके लिए सुझाया गया",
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
    },
    impacts: {
      positive: "सकारात्मक",
      neutral: "तटस्थ",
      caution: "सावधानी",
    },
    labels: {
      guest: "अतिथि",
      scenarioProgress: "परिदृश्य प्रगति",
      overallCompletion: "कुल पूर्णता",
      readTip: "सुझाव पढ़ें",
    },
  },
  ta: {
    app: {
      title: "வோட் சிமுலேட்டர் AI",
      subtitle: "நம்பிக்கையுடன் வாக்களிப்பு முடிவுகளை பயிற்சி செய்யுங்கள்",
    },
    nav: {
      choosePath: "உங்கள் பாதையைத் தேர்ந்தெடுக்கவும்",
      startSimulation: "பயிற்சியைத் தொடங்கு",
      progress: "முன்னேற்றம்",
      back: "பின்",
      continue: "தொடரவும்",
      reset: "மீட்டமை",
      completed: "முடிந்தது",
      backToHome: "முகப்பிற்குச் செல்லவும்",
      loading: "ஏற்றும்...",
      retry: "மீண்டும் முயற்சிக்கவும்",
      goBack: "திரும்பவும்",
      connectionIssue: "இணைப்பு சிக்கல். மீண்டும் முயற்சிக்கிறது...",
    },
    header: {
      language: "மொழி",
      overallProgress: "ஒட்டுமொத்த முன்னேற்றம்",
      darkMode: "இருண்ட பயன்முறை",
      lightMode: "ஒளி பயன்முறை",
    },
    home: {
      title: "ஊடாடும் வாக்களிப்பு பயிற்சிகள்",
      description: "ழிகாட்டப்பட்ட முடிவுகள் மற்றும் நடைமுறை ஆலோசனைகளுடன் உண்மையான வாக்களிப்பு சூழல்களில் பயிற்சி பெறுங்கள்.",
      recommended: "உங்களுக்கு பரிந்துரைக்கப்பட்டது",
    },
    simulations: {
      firstTime: {
        title: "முதல் முறை வாக்காளர்",
        description: "பதிவுசெய்தல் முதல் வாக்களிப்பு உறுதிப்படுத்தல் வரை முழு செயல்முறையைக் கற்றுக்கவும்.",
      },
      lostId: {
        title: "தொடர்பு அடையாளம் இழப்பு",
        description: "மாற்று அடையாளங்கள் மற்றும் தற்காலிக வாக்குச்சீட்டு செயல்முறையைக் கண்டறியுங்கள்.",
      },
      moved: {
        title: "சமீபத்திய இடம்பெயர்வு",
        description: "முகவரி புதுப்பித்தல் மற்றும் தொகுதி மாற்றத்தை சரியாக நிர்வகிக்கவும்.",
      },
    },
    runner: {
      chooseAction: "உங்கள் அடுத்த செயலைத் தேர்ந்தெடுக்கவும்",
      helpfulTip: "பயனுள்ள குறிப்பு",
      step: "படி",
      simulationComplete: "பயிற்சி முடிந்தது!",
      successMessage: "சிறப்பு! இந்த காட்சியை நீங்கள் வெற்றிகரமாக சென்றீர்கள்.",
    },
    impacts: {
      positive: "நேர்மறை",
      neutral: "நடுநிலை",
      caution: "எச்சரிக்கை",
    },
    labels: {
      guest: "விருந்தினர்",
      scenarioProgress: "காட்சி முன்னேற்றம்",
      overallCompletion: "ஒட்டுமொத்த முடிப்பு",
      readTip: "குறிப்பைப் படிக்கவும்",
    },
  },
};
