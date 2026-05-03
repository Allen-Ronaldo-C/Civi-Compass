import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import localforage from "localforage";
import { simulations } from "../simulations";

type SimulationId = keyof typeof simulations;

interface SimulationProgress {
  currentStepId: string;
  history: string[];
  completed: boolean;
}

interface ProgressState {
  bySimulation: Record<SimulationId, SimulationProgress>;
}

interface ProgressContextValue {
  progress: ProgressState;
  setCurrentStep: (simulationId: SimulationId, stepId: string) => void;
  goBackStep: (simulationId: SimulationId) => string | null;
  resetSimulation: (simulationId: SimulationId) => void;
  markComplete: (simulationId: SimulationId) => void;
  getScenarioProgress: (simulationId: SimulationId) => number;
  getOverallProgress: () => number;
}

const STORAGE_KEY = "vote.ai.progress";

function makeDefaultState(): ProgressState {
  const bySimulation = {} as Record<SimulationId, SimulationProgress>;
  (Object.keys(simulations) as SimulationId[]).forEach((id) => {
    bySimulation[id] = {
      currentStepId: simulations[id].steps[0].id,
      history: [simulations[id].steps[0].id],
      completed: false,
    };
  });
  return { bySimulation };
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<ProgressState>(makeDefaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    localforage.getItem<ProgressState>(STORAGE_KEY).then((saved) => {
      if (mounted && saved?.bySimulation) setProgress(saved);
      setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void localforage.setItem(STORAGE_KEY, progress);
  }, [progress, hydrated]);

  const setCurrentStep = useCallback((simulationId: SimulationId, stepId: string) => {
    setProgress((prev) => {
      const current = prev.bySimulation[simulationId];
      return {
        ...prev,
        bySimulation: {
          ...prev.bySimulation,
          [simulationId]: {
            ...current,
            currentStepId: stepId,
            history: [...current.history, stepId],
          },
        },
      };
    });
  }, []);

  const goBackStep = useCallback((simulationId: SimulationId) => {
    let output: string | null = null;
    setProgress((prev) => {
      const current = prev.bySimulation[simulationId];
      if (current.history.length <= 1) {
        output = current.currentStepId;
        return prev;
      }
      const nextHistory = current.history.slice(0, -1);
      output = nextHistory[nextHistory.length - 1] ?? current.currentStepId;
      return {
        ...prev,
        bySimulation: {
          ...prev.bySimulation,
          [simulationId]: {
            ...current,
            currentStepId: output,
            history: nextHistory,
          },
        },
      };
    });
    return output;
  }, []);

  const resetSimulation = useCallback((simulationId: SimulationId) => {
    const first = simulations[simulationId].steps[0].id;
    setProgress((prev) => ({
      ...prev,
      bySimulation: {
        ...prev.bySimulation,
        [simulationId]: {
          currentStepId: first,
          history: [first],
          completed: false,
        },
      },
    }));
  }, []);

  const markComplete = useCallback((simulationId: SimulationId) => {
    setProgress((prev) => ({
      ...prev,
      bySimulation: {
        ...prev.bySimulation,
        [simulationId]: {
          ...prev.bySimulation[simulationId],
          completed: true,
        },
      },
    }));
  }, []);

  const getScenarioProgress = useCallback(
    (simulationId: SimulationId) => {
      const sim = simulations[simulationId];
      const record = progress.bySimulation[simulationId];
      const idx = sim.steps.findIndex((s) => s.id === record.currentStepId);
      const stepNum = Math.max(0, idx + 1);
      return Math.round((stepNum / sim.steps.length) * 100);
    },
    [progress]
  );

  const getOverallProgress = useCallback(() => {
    const ids = Object.keys(simulations) as SimulationId[];
    const total = ids.reduce((sum, id) => sum + getScenarioProgress(id), 0);
    return Math.round(total / ids.length);
  }, [getScenarioProgress]);

  const value = useMemo(
    () => ({
      progress,
      setCurrentStep,
      goBackStep,
      resetSimulation,
      markComplete,
      getScenarioProgress,
      getOverallProgress,
    }),
    [progress, setCurrentStep, goBackStep, resetSimulation, markComplete, getScenarioProgress, getOverallProgress]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
