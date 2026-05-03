import React, { useState } from 'react';
import { useT } from '../hooks/useT';
import { useUser } from '../context/UserContext';
import { HelpCircle, Trash2, ArrowRightLeft, UserPlus, FileSearch, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const scenarios = [
  { 
    id: 'lost_id', 
    icon: Trash2, 
    label: 'scenario_lost_id',
    guidance: ["File an FIR online for the lost ID.", "Visit NVSP portal to request a duplicate.", "Pay the replacement fee."]
  },
  { 
    id: 'moved', 
    icon: ArrowRightLeft, 
    label: 'scenario_moved',
    guidance: ["Fill Form 8 for shifting residence.", "Submit address proof for the new location.", "Wait for BLO verification."]
  },
  { 
    id: 'first_time', 
    icon: UserPlus, 
    label: 'scenario_first_time',
    guidance: ["Ensure you are 18+ years old.", "Fill Form 6 on the Voter Portal.", "Upload age and address proofs."]
  },
  { 
    id: 'not_on_list', 
    icon: FileSearch, 
    label: 'scenario_not_on_list',
    guidance: ["Search your name in electoral roll.", "If missing, contact your local ERO.", "Re-apply if registration was rejected."]
  },
];

const ScenarioSimulator: React.FC = () => {
  const { t } = useT();
  const { isHighContrast } = useUser();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  const handleScenarioClick = (scenarioId: string) => {
    setActiveScenario(scenarioId === activeScenario ? null : scenarioId);
    
    // Also trigger AI chat for more context if they want
    const scenario = scenarios.find(s => s.id === scenarioId);
    if (scenario) {
      const prompt = `Explain what I should do in this scenario: ${t(scenario.label)}`;
      window.dispatchEvent(new CustomEvent('trigger-ai-chat', { detail: prompt }));
    }
  };

  const activeData = scenarios.find(s => s.id === activeScenario);

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="scenario-simulator"
    >
      <div className="section-head">
        <div className="section-icon">
          <HelpCircle size={20} />
        </div>
        <h2 className="section-title">{t('scenarios')}</h2>
      </div>

      <div className="scenario-sim-grid">
        {scenarios.map((s) => (
          <button
            key={s.id}
            onClick={() => handleScenarioClick(s.id)}
            className={`scenario-sim-btn ${isHighContrast ? 'scenario-sim-btn--contrast' : ''} ${activeScenario === s.id ? 'scenario-sim-btn--active' : ''}`}
          >
            <div className={`scenario-sim-icon ${activeScenario === s.id ? 'scenario-sim-icon--active' : ''}`}>
              <s.icon size={20} />
            </div>
            <span className="scenario-sim-label">{t(s.label)}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {activeData && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            className="scenario-sim-expand"
          >
            <div className="scenario-sim-card">
              <button 
                onClick={() => setActiveScenario(null)}
                className="scenario-sim-close"
              >
                <X size={16} />
              </button>
              
              <h4 className="scenario-sim-card-title">
                <activeData.icon size={16} /> Action Steps
              </h4>
              <ul className="scenario-sim-list">
                {activeData.guidance.map((step, idx) => (
                  <motion.li 
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="scenario-sim-step"
                  >
                    <div className="scenario-sim-step-index">
                      {idx + 1}
                    </div>
                    <span>{step}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="scenario-sim-footer-link">
                <ArrowRight size={14} /> Asking AI Assistant for more details...
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default ScenarioSimulator;
