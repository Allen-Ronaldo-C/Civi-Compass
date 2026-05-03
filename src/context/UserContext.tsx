import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserData {
  age: string;
  location: string;
  voterIdStatus: 'yes' | 'no' | 'lost';
  residency: string;
}

export type SimulationState = 'not_started' | 'in_progress' | 'completed';

export interface JourneyStep {
  narrative: string;
  choiceMade: string;
  feedback_type?: 'good' | 'risky' | 'incorrect' | 'neutral';
  feedback_text?: string;
  is_success?: boolean;
}

interface UserContextType {
  userData: UserData;
  setUserData: React.Dispatch<React.SetStateAction<UserData>>;
  eligibilityStatus: string;
  readinessScore: number;
  isHighContrast: boolean;
  toggleHighContrast: () => void;
  largeTextMode: boolean;
  toggleLargeTextMode: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  progress: number;
  updateProgress: (step: number) => void;
  currentSimulationState: SimulationState;
  setSimulationState: (state: SimulationState) => void;
  simulationJourney: JourneyStep[];
  addToJourney: (step: JourneyStep) => void;
  popJourney: () => void;
  resetJourney: () => void;
  activeScenario: string | null;
  setActiveScenario: (scenario: string | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userData, setUserData] = useState<UserData>({
    age: '',
    location: '',
    voterIdStatus: 'no',
    residency: '',
  });

  const [eligibilityStatus, setEligibilityStatus] = useState<string>('Unknown');
  const [readinessScore, setReadinessScore] = useState<number>(0);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [largeTextMode, setLargeTextMode] = useState(false);
  const [language, setLanguageState] = useState('en');
  const [progress, setProgress] = useState(0);
  
  // Simulation States
  const [currentSimulationState, setSimulationState] = useState<SimulationState>('not_started');
  const [simulationJourney, setSimulationJourney] = useState<JourneyStep[]>([]);
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  useEffect(() => {
    // Basic Eligibility Logic & Readiness Score
    const ageNum = parseInt(userData.age);
    let score = 0;
    
    // Base score for filled fields
    if (userData.age) score += 15;
    if (userData.location) score += 15;
    if (userData.residency) score += 10;
    if (userData.voterIdStatus !== 'no') score += 10;

    if (isNaN(ageNum)) {
      setEligibilityStatus('Incomplete Data');
    } else if (ageNum >= 18 && userData.voterIdStatus === 'yes') {
      setEligibilityStatus('Eligible to Vote');
      score += 50; // Max out score if fully eligible
    } else if (ageNum >= 18 && userData.voterIdStatus !== 'yes') {
      setEligibilityStatus('Eligible but Action Required');
      score += 30; // Partial score for being of age but needing action
    } else {
      setEligibilityStatus('Not Eligible (Underage)');
      score = 0; // Reset score if not eligible
    }
    
    setReadinessScore(Math.min(100, score));
  }, [userData]);

  const toggleHighContrast = () => setIsHighContrast(!isHighContrast);
  const toggleLargeTextMode = () => setLargeTextMode(!largeTextMode);
  
  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    // i18n change language will be handled in the component
  };

  const updateProgress = (step: number) => setProgress(step);
  
  const addToJourney = (step: JourneyStep) => {
    setSimulationJourney(prev => [...prev, step]);
  };
  
  const popJourney = () => {
    setSimulationJourney(prev => prev.slice(0, -1));
  };
  
  const resetJourney = () => {
    setSimulationJourney([]);
    setSimulationState('not_started');
    setActiveScenario(null);
  };

  return (
    <UserContext.Provider value={{ 
      userData, 
      setUserData, 
      eligibilityStatus,
      readinessScore,
      isHighContrast, 
      toggleHighContrast,
      largeTextMode,
      toggleLargeTextMode,
      language, 
      setLanguage,
      progress,
      updateProgress,
      currentSimulationState,
      setSimulationState,
      simulationJourney,
      addToJourney,
      popJourney,
      resetJourney,
      activeScenario,
      setActiveScenario
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
