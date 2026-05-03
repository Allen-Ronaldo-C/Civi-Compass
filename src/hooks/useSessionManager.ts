import { useState, useEffect, useCallback, useRef } from 'react';

interface SessionData {
  userId?: string;
  simulationProgress: Record<string, {
    currentStepId: string;
    journey: Array<{
      narrative: string;
      choiceMade: string;
      feedback_type?: string;
      feedback_text?: string;
      is_success?: boolean;
    }>;
    lastAccessed: number;
    isCompleted: boolean;
  }>;
  userPreferences: {
    language: string;
    voiceEnabled: boolean;
    highContrast: boolean;
    tooltipsEnabled: boolean;
  };
  overallStats: {
    totalSimulations: number;
    completedSimulations: number;
    averageScore: number;
    totalTimeSpent: number;
  };
}

const SESSION_STORAGE_KEY = 'vsa_session_data';
const SESSION_EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours

export function useSessionManager() {
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load session data on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        
        // Check if session is expired
        if (Date.now() - parsed.lastAccessed > SESSION_EXPIRY_TIME) {
          localStorage.removeItem(SESSION_STORAGE_KEY);
          initializeNewSession();
        } else {
          setSessionData(parsed);
        }
      } else {
        initializeNewSession();
      }
    } catch (error) {
      console.error('Failed to load session data:', error);
      initializeNewSession();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const initializeNewSession = useCallback(() => {
    const newSession: SessionData = {
      simulationProgress: {},
      userPreferences: {
        language: 'en',
        voiceEnabled: false,
        highContrast: false,
        tooltipsEnabled: true,
      },
      overallStats: {
        totalSimulations: 0,
        completedSimulations: 0,
        averageScore: 0,
        totalTimeSpent: 0,
      },
    };
    setSessionData(newSession);
    saveSessionData(newSession);
  }, []);

  const saveSessionData = useCallback((data: SessionData) => {
    try {
      const dataToSave = {
        ...data,
        lastAccessed: Date.now(),
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Failed to save session data:', error);
    }
  }, []);

  const updateSimulationProgress = useCallback((
    simulationId: string,
    progress: SessionData['simulationProgress'][string]
  ) => {
    setSessionData(prev => {
      if (!prev) return prev;
      
      const updated = {
        ...prev,
        simulationProgress: {
          ...prev.simulationProgress,
          [simulationId]: {
            ...progress,
            lastAccessed: Date.now(),
          },
        },
      };
      
      saveSessionData(updated);
      return updated;
    });
  }, [saveSessionData]);

  const getSimulationProgress = useCallback((simulationId: string) => {
    return sessionData?.simulationProgress[simulationId] || null;
  }, [sessionData]);

  const hasUnfinishedSimulation = useCallback((simulationId: string) => {
    const progress = getSimulationProgress(simulationId);
    return progress && !progress.isCompleted;
  }, [getSimulationProgress]);

  const updateUserPreferences = useCallback((preferences: Partial<SessionData['userPreferences']>) => {
    setSessionData(prev => {
      if (!prev) return prev;
      
      const updated = {
        ...prev,
        userPreferences: {
          ...prev.userPreferences,
          ...preferences,
        },
      };
      
      saveSessionData(updated);
      return updated;
    });
  }, [saveSessionData]);

  const updateOverallStats = useCallback((stats: Partial<SessionData['overallStats']>) => {
    setSessionData(prev => {
      if (!prev) return prev;
      
      const updated = {
        ...prev,
        overallStats: {
          ...prev.overallStats,
          ...stats,
        },
      };
      
      saveSessionData(updated);
      return updated;
    });
  }, [saveSessionData]);

  const completeSimulation = useCallback((simulationId: string, score: number, timeSpent: number) => {
    setSessionData(prev => {
      if (!prev) return prev;
      
      const currentProgress = prev.simulationProgress[simulationId];
      const wasAlreadyCompleted = currentProgress?.isCompleted || false;
      
      const updated = {
        ...prev,
        simulationProgress: {
          ...prev.simulationProgress,
          [simulationId]: {
            ...(currentProgress || {
              currentStepId: '',
              journey: [],
            }),
            isCompleted: true,
            lastAccessed: Date.now(),
          },
        },
        overallStats: {
          ...prev.overallStats,
          totalSimulations: prev.overallStats.totalSimulations + (wasAlreadyCompleted ? 0 : 1),
          completedSimulations: prev.overallStats.completedSimulations + (wasAlreadyCompleted ? 0 : 1),
          averageScore: wasAlreadyCompleted 
            ? (prev.overallStats.averageScore * prev.overallStats.completedSimulations + score) / (prev.overallStats.completedSimulations + 1)
            : (prev.overallStats.averageScore * prev.overallStats.completedSimulations + score) / Math.max(1, prev.overallStats.completedSimulations + 1),
          totalTimeSpent: prev.overallStats.totalTimeSpent + timeSpent,
        },
      };
      
      saveSessionData(updated);
      return updated;
    });
  }, [saveSessionData]);

  const clearSession = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      setSessionData(null);
      initializeNewSession();
    } catch (error) {
      console.error('Failed to clear session:', error);
    }
  }, [initializeNewSession]);

  const getSessionSummary = useCallback(() => {
    if (!sessionData) return null;

    const { simulationProgress, overallStats } = sessionData;
    const inProgressCount = Object.values(simulationProgress).filter(p => !p.isCompleted).length;
    const completionRate = overallStats.totalSimulations > 0 
      ? (overallStats.completedSimulations / overallStats.totalSimulations) * 100 
      : 0;

    return {
      inProgressCount,
      completionRate,
      totalSimulations: overallStats.totalSimulations,
      completedSimulations: overallStats.completedSimulations,
      averageScore: overallStats.averageScore,
      totalTimeSpent: overallStats.totalTimeSpent,
    };
  }, [sessionData]);

  return {
    sessionData,
    isLoading,
    updateSimulationProgress,
    getSimulationProgress,
    hasUnfinishedSimulation,
    updateUserPreferences,
    updateOverallStats,
    completeSimulation,
    clearSession,
    getSessionSummary,
  };
}

// Hook for tracking time spent in simulations
// Hook for tracking time spent in simulations
export function useTimeTracker(_simulationId: string, _isActive: boolean) {
  const [timeSpent, setTimeSpent] = useState(0);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    if (_isActive) {
      startTimeRef.current = Date.now();
    } else {
      if (startTimeRef.current > 0) {
        const sessionTime = Date.now() - startTimeRef.current;
        setTimeSpent(prev => prev + sessionTime);
        startTimeRef.current = 0;
      }
    }

    return () => {
      if (_isActive && startTimeRef.current > 0) {
        const sessionTime = Date.now() - startTimeRef.current;
        setTimeSpent(prev => prev + sessionTime);
      }
    };
  }, [_isActive]);

  const resetTime = useCallback(() => {
    setTimeSpent(0);
    startTimeRef.current = 0;
  }, []);

  return { timeSpent, resetTime };
}
