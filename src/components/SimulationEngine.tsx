import React, { Suspense, lazy, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bot, Award, RefreshCcw, Info, ArrowLeft, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from './Layout';
import { useUser } from '../context/UserContext';
import { getSimulationStep } from '../services/gemini';
import type { SimulationStepResponse } from '../services/gemini';

// Lazy load components for better performance
const AIExplanationPanel = lazy(() => import('./AIExplanationPanel'));
const CircularProgress = lazy(() => import('./CircularProgress'));

const SimulationEngine: React.FC = () => {
  const { 
    userData, 
    activeScenario, 
    currentSimulationState, 
    setSimulationState, 
    simulationJourney, 
    addToJourney, 
    popJourney,
    resetJourney
  } = useUser();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [currentStepData, setCurrentStepData] = useState<SimulationStepResponse | null>(null);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'reconnecting' | 'offline'>('connected');
  const endOfJourneyRef = useRef<HTMLDivElement>(null);

  // Initialize the scenario
  useEffect(() => {
    if (currentSimulationState === 'in_progress' && simulationJourney.length === 0 && !isLoading && !currentStepData) {
      loadNextStep("Start");
    }
  }, [currentSimulationState, simulationJourney, activeScenario]);

  useEffect(() => {
    endOfJourneyRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [simulationJourney, currentStepData, isLoading]);

  const loadNextStep = useCallback(async (choice: string) => {
    if (!activeScenario || isLoading) return;
    
    setIsLoading(true);
    if (choice === "Retry") {
      setIsRetrying(true);
    }
    setExplanationOpen(false);
    setConnectionStatus('reconnecting');

    const previousChoices = simulationJourney.map(s => s.choiceMade);
    if (choice !== "Start" && choice !== "Retry") previousChoices.push(choice);

    const contextString = `Age: ${userData.age || 'Unknown'}, Location: ${userData.location || 'Unknown'}`;
    
    try {
      const response = await getSimulationStep(activeScenario, previousChoices, contextString);
      
      if (response) {
        setConnectionStatus('connected');
        
        if (currentStepData && choice !== "Start") {
          addToJourney({
            narrative: currentStepData.narrative,
            choiceMade: choice,
            feedback_type: response.feedback_type,
            feedback_text: response.feedback_text
          });
        }
        
        setCurrentStepData(response);

        if (response.is_end) {
          addToJourney({
            narrative: response.narrative,
            choiceMade: "Simulation Concluded",
            is_success: response.is_success
          });
          setSimulationState('completed');
        }
      } else {
        setConnectionStatus('offline');
      }
    } catch (error) {
      console.error('Simulation step loading failed:', error);
      setConnectionStatus('offline');
    } finally {
      setIsLoading(false);
      setIsRetrying(false);
    }
  }, [activeScenario, simulationJourney, userData.age, userData.location, currentStepData, addToJourney, setSimulationState, isLoading]);

  const handleBack = useCallback(async () => {
    if (simulationJourney.length === 0) {
      resetJourney();
      return;
    }
    if (isLoading) return;
    
    setIsLoading(true);
    setExplanationOpen(false);
    setConnectionStatus('reconnecting');
    
    const newJourney = simulationJourney.slice(0, -1);
    const previousChoices = newJourney.map(s => s.choiceMade);
    const contextString = `Age: ${userData.age || 'Unknown'}, Location: ${userData.location || 'Unknown'}`;
    
    try {
      const response = await getSimulationStep(activeScenario!, previousChoices, contextString);
      if (response) {
        setConnectionStatus('connected');
        setCurrentStepData(response);
        popJourney();
      } else {
        setConnectionStatus('offline');
      }
    } catch (error) {
      console.error('Back navigation failed:', error);
      setConnectionStatus('offline');
    } finally {
      setIsLoading(false);
    }
  }, [simulationJourney, resetJourney, userData.age, userData.location, activeScenario, popJourney, isLoading]);

  const readinessScore = useMemo(() => {
    let score = 100;
    simulationJourney.forEach(step => {
      if (step.feedback_type === 'risky') score -= 15;
      if (step.feedback_type === 'incorrect') score -= 30;
    });
    const finalStep = simulationJourney[simulationJourney.length - 1];
    if (finalStep && finalStep.is_success === false) {
      score -= 20;
    }
    return Math.max(0, Math.min(100, score));
  }, [simulationJourney]);

  if (currentSimulationState === 'not_started') return null;

  return (
    <div className="sim-engine">
      
      {/* Top Header / Progress */}
      <div className="sim-toolbar">
        <button 
          onClick={handleBack}
          disabled={isLoading}
          className="sim-back-btn"
          aria-label="Go back to previous step"
        >
          <ArrowLeft size={18} /> {isLoading ? "Loading..." : "Go Back"}
        </button>

        {currentStepData && currentSimulationState === 'in_progress' && (
          <div className="sim-progress-wrap">
            <span className="sim-step-label">
              Step {currentStepData.step_number} {connectionStatus === 'reconnecting' && '(Reconnecting...)'}
            </span>
            <div className="sim-progress-track">
              <motion.div 
                className="sim-progress-fill"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (currentStepData.step_number / Math.max(currentStepData.step_number, currentStepData.total_predicted_steps)) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Journey History Log */}
      <div className="sim-journey-list">
        {simulationJourney.map((step, idx) => (
          <div key={idx} className="sim-journey-item">
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="sim-narrative-bubble"
            >
              {step.narrative}
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="sim-choice-row"
            >
              <div className="sim-choice-bubble">
                {step.choiceMade}
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="sim-loading-row"
        >
          <div className="sim-loading-avatar">
            <Bot size={24} />
          </div>
          <div className="sim-loading-bubble">
            <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
            <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
            <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
          </div>
        </motion.div>
      ) : currentSimulationState === 'in_progress' && currentStepData ? (
        <div className="sim-current-wrap">
          
          {/* Feedback from previous choice */}
          {currentStepData.feedback_type && currentStepData.feedback_type !== 'neutral' && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={cn("sim-feedback", `sim-feedback--${currentStepData.feedback_type}`)}
            >
              <div className="sim-feedback-icon">
                {currentStepData.feedback_type === 'good' && <CheckCircle size={22} />}
                {currentStepData.feedback_type === 'risky' && <AlertTriangle size={22} />}
                {currentStepData.feedback_type === 'incorrect' && <XCircle size={22} />}
              </div>
              <div>
                <h4 className="sim-feedback-title">
                  {currentStepData.feedback_type} Choice
                </h4>
                <p className="sim-feedback-text">{currentStepData.feedback_text}</p>
              </div>
            </motion.div>
          )}

          {/* Current Narrative & Choices */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sim-current-card"
          >
            <button 
              onClick={() => setExplanationOpen(true)}
              className="sim-info-btn"
              title="Why these choices?"
            >
              <Info size={20} />
            </button>

            <p className="sim-current-text">
              {currentStepData.narrative}
            </p>

            <div className="sim-choice-list">
              {currentStepData.choices.map((choice, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: isLoading ? 1 : 1.02 }}
                  whileTap={{ scale: isLoading ? 1 : 0.98 }}
                  onClick={() => (choice === "Go Back" ? handleBack() : loadNextStep(choice))}
                  disabled={isLoading}
                  className={`sim-choice-btn ${isLoading ? "sim-choice-btn--loading" : ""} ${choice === "Retry" && isRetrying ? "sim-choice-btn--retry" : ""}`.trim()}
                  aria-label={`Choose: ${choice}`}
                >
                  {isLoading && choice === "Retry" ? (
                    <>
                      <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
                      <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                      <motion.div className="sim-loading-dot" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                    </>
                  ) : (
                    choice
                  )}
                </motion.button>
              ))}
            </div>

            <Suspense fallback={null}>
              <AIExplanationPanel
                explanation={currentStepData.legal_explanation}
                isOpen={explanationOpen}
                onClose={() => setExplanationOpen(false)}
              />
            </Suspense>
          </motion.div>
        </div>
      ) : null}

      {/* Completion State */}
      {currentSimulationState === 'completed' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="sim-complete"
        >
          {simulationJourney[simulationJourney.length - 1]?.is_success ? (
             <div className="sim-complete-bg sim-complete-bg--success" />
          ) : (
            <div className="sim-complete-bg sim-complete-bg--error" />
          )}
          
          <div className={cn(
            "sim-complete-icon",
            simulationJourney[simulationJourney.length - 1]?.is_success 
              ? "sim-complete-icon--success"
              : "sim-complete-icon--error"
          )}>
            {simulationJourney[simulationJourney.length - 1]?.is_success ? <Award size={48} /> : <AlertTriangle size={48} />}
          </div>
          
          <h2 className="sim-complete-title">
            {simulationJourney[simulationJourney.length - 1]?.is_success ? "Simulation Complete!" : "Simulation Ended"}
          </h2>
          <p className="sim-complete-copy">
             {simulationJourney[simulationJourney.length - 1]?.narrative}
          </p>
          
          <div className="sim-summary">
            <div className="sim-summary-score">
              <span className="sim-summary-label">Readiness Score</span>
              <CircularProgress 
                progress={readinessScore}
                size={120} 
                strokeWidth={10} 
                className={readinessScore > 70 ? "text-success" : "text-warning"}
              />
            </div>
            
            <div className="sim-summary-analysis">
              <h4 className="sim-summary-label">Journey Analysis</h4>
              <ul className="sim-summary-list">
                {simulationJourney.filter(s => s.feedback_type === 'risky' || s.feedback_type === 'incorrect').length === 0 ? (
                  <li className="sim-pill sim-pill--success">
                    <CheckCircle size={20} /> Perfect execution! No mistakes.
                  </li>
                ) : (
                  simulationJourney.map((step, idx) => {
                    if (step.feedback_type === 'risky') return <li key={idx} className="sim-pill sim-pill--warning"><AlertTriangle size={20} className="icon-shrink" /> <span className="grow">Risky: {step.feedback_text}</span></li>;
                    if (step.feedback_type === 'incorrect') return <li key={idx} className="sim-pill sim-pill--error"><XCircle size={20} className="icon-shrink" /> <span className="grow">Mistake: {step.feedback_text}</span></li>;
                    return null;
                  })
                )}
              </ul>
            </div>
          </div>

          <button 
            onClick={resetJourney}
            className="sim-reset-btn"
          >
            <RefreshCcw size={20} /> Try Another Scenario
          </button>
        </motion.div>
      )}

      <div ref={endOfJourneyRef} />
    </div>
  );
};

export default SimulationEngine;
