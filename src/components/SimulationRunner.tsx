import React, { useMemo, useState } from "react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import type { SimulationData, SimulationStep } from "../simulations";
import { simulations } from "../simulations";
import { useProgress } from "../context/ProgressContext";
import { useT } from "../hooks/useT";

interface Props {
  simulation: SimulationData;
  onDone: () => void;
}

export const SimulationRunner: React.FC<Props> = ({ simulation, onDone }) => {
  const simulationId = simulation.id as keyof typeof simulations;
  const { t } = useT();
  const { progress, setCurrentStep, goBackStep, resetSimulation, markComplete, getScenarioProgress } = useProgress();
  const [loadingChoice, setLoadingChoice] = useState<string | null>(null);

  const record = progress.bySimulation[simulationId];
  const step = useMemo<SimulationStep | undefined>(
    () => simulation.steps.find((s) => s.id === record.currentStepId),
    [simulation, record.currentStepId]
  );

  const progressPercent = getScenarioProgress(simulationId);

  if (!step) {
    return (
      <div className="scenario-expanded">
        <p>{t("nav.loading")}</p>
      </div>
    );
  }

  const handleChoice = async (nextStepId: string | null, label: string) => {
    setLoadingChoice(label);
    await new Promise((r) => setTimeout(r, 220));

    if (nextStepId === null) {
      markComplete(simulationId);
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.68 } });
      setLoadingChoice(null);
      onDone();
      return;
    }

    setCurrentStep(simulationId, nextStepId);
    setLoadingChoice(null);
  };

  return (
    <div className="sim-engine">
      <div className="sim-toolbar">
        <button className="btn btn-secondary" onClick={() => goBackStep(simulationId)} disabled={Boolean(loadingChoice)}>
          {t("nav.back")}
        </button>
        <div className="sim-progress-wrap">
          <span className="sim-step-label">
            {t("runner.step")} {simulation.steps.findIndex((s) => s.id === step.id) + 1}/{simulation.steps.length}
          </span>
          <div className="sim-progress-track">
            <div className="sim-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={step.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="sim-current-card"
        >
          <h3 className="scenario-expanded-title">{step.title}</h3>
          <p className="sim-current-text">{step.content}</p>
          <p className="map-note">
            <strong>{t("runner.helpfulTip")}:</strong> {step.helpfulTip}
          </p>

          <div className="sim-choice-list">
            {step.choices.map((choice) => (
              <button
                key={`${step.id}-${choice.text}`}
                className="sim-choice-btn"
                onClick={() => handleChoice(choice.nextStepId, choice.text)}
                disabled={Boolean(loadingChoice)}
              >
                {loadingChoice === choice.text ? t("nav.loading") : choice.text}
              </button>
            ))}
          </div>

          <div className="walkthrough-actions" style={{ marginTop: "0.75rem" }}>
            <button className="btn btn-secondary" onClick={() => resetSimulation(simulationId)} disabled={Boolean(loadingChoice)}>
              {t("nav.reset")}
            </button>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
};
