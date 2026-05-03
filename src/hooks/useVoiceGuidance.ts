import { useState, useEffect, useCallback, useRef } from 'react';

export interface VoiceSettings {
  enabled: boolean;
  rate: number;
  pitch: number;
  volume: number;
  voice: string | null;
}

export function useVoiceGuidance() {
  const [settings, setSettings] = useState<VoiceSettings>({
    enabled: false,
    rate: 1.0,
    pitch: 1.0,
    volume: 0.8,
    voice: null,
  });
  
  const [isSupported, setIsSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check for speech synthesis support and load voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
      
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices();
        setAvailableVoices(voices);
        
        // Select a default voice (prefer English)
        const defaultVoice = voices.find(voice => 
          voice.lang.startsWith('en') && voice.localService
        ) || voices[0] || null;
        
        setSettings(prev => ({ ...prev, voice: defaultVoice?.voiceURI || null }));
      };

      loadVoices();
      
      // Voices might load asynchronously
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const speak = useCallback((text: string, options?: Partial<VoiceSettings>) => {
    if (!isSupported || !settings.enabled) return;

    // Cancel any ongoing speech
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    currentUtteranceRef.current = utterance;

    // Apply settings
    utterance.rate = options?.rate ?? settings.rate;
    utterance.pitch = options?.pitch ?? settings.pitch;
    utterance.volume = options?.volume ?? settings.volume;

    // Set voice
    if (settings.voice) {
      const voice = availableVoices.find(v => v.voiceURI === settings.voice);
      if (voice) {
        utterance.voice = voice;
      }
    }

    // Event handlers
    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
    };

    speechSynthesis.speak(utterance);
  }, [isSupported, settings, availableVoices]);

  const stop = useCallback(() => {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      currentUtteranceRef.current = null;
    }
  }, []);

  const updateSettings = useCallback((newSettings: Partial<VoiceSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    
    // Save to localStorage
    try {
      localStorage.setItem('vsa_voice_settings', JSON.stringify({ ...settings, ...newSettings }));
    } catch (error) {
      console.warn('Failed to save voice settings:', error);
    }
  }, [settings]);

  // Load settings from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('vsa_voice_settings');
      if (saved) {
        const parsedSettings = JSON.parse(saved);
        setSettings(prev => ({ ...prev, ...parsedSettings }));
      }
    } catch (error) {
      console.warn('Failed to load voice settings:', error);
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    settings,
    availableVoices,
    speak,
    stop,
    updateSettings,
  };
}

// Gamification system
export interface GamificationState {
  points: number;
  level: number;
  badges: Badge[];
  achievements: Achievement[];
  streak: number;
  totalSimulations: number;
  completedSimulations: number;
  averageScore: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  progress: number;
  maxProgress: number;
  unlockedAt?: number;
  points: number;
}

export function useGamification() {
  const [state, setState] = useState<GamificationState>({
    points: 0,
    level: 1,
    badges: [],
    achievements: [],
    streak: 0,
    totalSimulations: 0,
    completedSimulations: 0,
    averageScore: 0,
  });

  const addPoints = useCallback((points: number) => {
    setState(prev => {
      const newPoints = prev.points + points;
      const newLevel = Math.floor(newPoints / 100) + 1;
      
      return {
        ...prev,
        points: newPoints,
        level: newLevel,
      };
    });
  }, []);

  const completeSimulation = useCallback((score: number, timeSpent: number) => {
    setState(prev => {
      const newCompleted = prev.completedSimulations + 1;
      const newTotal = prev.totalSimulations + 1;
      const newAverage = ((prev.averageScore * prev.completedSimulations) + score) / newCompleted;
      
      // Calculate points based on performance
      let pointsEarned = Math.floor(score / 10) + 10; // Base points + score-based points
      
      // Bonus points for speed
      if (timeSpent < 300000) { // Less than 5 minutes
        pointsEarned += 5;
      }
      
      // Streak bonus
      const newStreak = prev.streak + 1;
      if (newStreak > 1) {
        pointsEarned += newStreak * 2;
      }
      
      return {
        ...prev,
        points: prev.points + pointsEarned,
        completedSimulations: newCompleted,
        totalSimulations: newTotal,
        averageScore: newAverage,
        streak: newStreak,
        level: Math.floor((prev.points + pointsEarned) / 100) + 1,
      };
    });
  }, []);

  const unlockBadge = useCallback((badge: Badge) => {
    setState(prev => ({
      ...prev,
      badges: [...prev.badges.filter(b => b.id !== badge.id), { ...badge, unlockedAt: Date.now() }],
    }));
  }, []);

  const updateAchievement = useCallback((achievementId: string, progress: number) => {
    setState(prev => ({
      ...prev,
      achievements: prev.achievements.map(a => 
        a.id === achievementId 
          ? { ...a, progress: Math.min(a.maxProgress, progress) }
          : a
      ),
    }));
  }, []);

  return {
    state,
    addPoints,
    completeSimulation,
    unlockBadge,
    updateAchievement,
  };
}

// Decision impact feedback system
export interface DecisionImpact {
  choice: string;
  impact: 'positive' | 'negative' | 'neutral';
  explanation: string;
  consequences: string[];
  score: number;
  category: 'legal' | 'practical' | 'time' | 'cost';
}

export function useDecisionImpact() {
  const [impacts, setImpacts] = useState<DecisionImpact[]>([]);
  const [currentImpact, setCurrentImpact] = useState<DecisionImpact | null>(null);

  const analyzeDecision = useCallback((
    choice: string,
    _context?: string,
    _expectedOutcome?: string
  ): DecisionImpact => {
    // Simple heuristic-based analysis (in production, this would use AI)
    let impact: 'positive' | 'negative' | 'neutral' = 'neutral';
    let score = 50;
    let explanation = '';
    let consequences: string[] = [];
    let category: 'legal' | 'practical' | 'time' | 'cost' = 'practical';

    // Analyze choice keywords for impact
    const lowerChoice = choice.toLowerCase();
    
    if (lowerChoice.includes('check') || lowerChoice.includes('verify') || lowerChoice.includes('prepare')) {
      impact = 'positive';
      score = 85;
      explanation = 'This is a proactive approach that helps prevent issues.';
      consequences = [
        'Reduces risk of problems',
        'Saves time in the long run',
        'Increases confidence in the process'
      ];
      category = lowerChoice.includes('id') ? 'legal' : 'practical';
    } else if (lowerChoice.includes('wait') || lowerChoice.includes('delay') || lowerChoice.includes('skip')) {
      impact = 'negative';
      score = 35;
      explanation = 'This could lead to complications or missed opportunities.';
      consequences = [
        'May cause last-minute issues',
        'Could result in ineligibility',
        'Increases stress and uncertainty'
      ];
      category = 'time';
    } else if (lowerChoice.includes('retry') || lowerChoice.includes('try again')) {
      impact = 'neutral';
      score = 60;
      explanation = 'Taking another attempt shows persistence.';
      consequences = [
        'Opportunity to improve the outcome',
        'May require additional time',
        'Builds resilience'
      ];
      category = 'practical';
    }

    const decisionImpact: DecisionImpact = {
      choice,
      impact,
      explanation,
      consequences,
      score,
      category,
    };

    setCurrentImpact(decisionImpact);
    setImpacts(prev => [...prev, decisionImpact]);

    return decisionImpact;
  }, []);

  const resetImpacts = useCallback(() => {
    setImpacts([]);
    setCurrentImpact(null);
  }, []);

  const getImpactSummary = useCallback(() => {
    if (impacts.length === 0) return null;

    const positiveCount = impacts.filter(i => i.impact === 'positive').length;
    const negativeCount = impacts.filter(i => i.impact === 'negative').length;
    const neutralCount = impacts.filter(i => i.impact === 'neutral').length;
    const averageScore = impacts.reduce((sum, i) => sum + i.score, 0) / impacts.length;

    return {
      totalDecisions: impacts.length,
      positiveCount,
      negativeCount,
      neutralCount,
      averageScore,
      overallImpact: averageScore >= 70 ? 'excellent' : averageScore >= 50 ? 'good' : 'needs_improvement',
    };
  }, [impacts]);

  return {
    impacts,
    currentImpact,
    analyzeDecision,
    resetImpacts,
    getImpactSummary,
  };
}
