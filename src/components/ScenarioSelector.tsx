import React, { Suspense, lazy, useCallback, useMemo } from 'react';
import { useUser } from '../context/UserContext';
import { Trash2, ArrowRightLeft, UserPlus, FileSearch, ArrowRight, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SimulationEngine = lazy(() => import('./SimulationEngine'));

const scenarios = [
  { 
    id: 'First-time voter arriving at the polling station', 
    icon: UserPlus, 
    label: 'First-Time Voter',
    desc: 'Learn the basics of casting your first vote.'
  },
  { 
    id: 'Voter lost their voter ID card on election day', 
    icon: Trash2, 
    label: 'Lost Voter ID',
    desc: 'Discover alternative identification methods.'
  },
  { 
    id: 'Voter recently moved to a new city and wants to vote', 
    icon: ArrowRightLeft, 
    label: 'Recently Moved',
    desc: 'Understand how to update your constituency.'
  },
  { 
    id: 'Voter cannot find their name on the electoral roll at the booth', 
    icon: FileSearch, 
    label: 'Name Not on List',
    desc: 'Navigate the process if your registration is missing.'
  },
];

const ScenarioSelector: React.FC = () => {
  const { activeScenario, setActiveScenario, currentSimulationState, setSimulationState } = useUser();

  const handleStart = useCallback((scenarioId: string) => {
    setActiveScenario(scenarioId);
    setSimulationState('in_progress');
  }, [setActiveScenario, setSimulationState]);

  const activeData = useMemo(() => scenarios.find((s) => s.id === activeScenario), [activeScenario]);

  return (
    <div className="scenario-selector">
      <AnimatePresence mode="wait">
        {currentSimulationState === 'not_started' ? (
          <motion.section 
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="scenario-grid-view"
          >
            <div className="scenario-hero">
              <h1 className="scenario-hero-title">
                Choose Your Path
              </h1>
              <p className="scenario-hero-copy">
                Select a real-world voting scenario to begin your interactive simulation. Make choices, understand your rights, and get vote-ready.
              </p>
            </div>

            <div className="scenario-grid">
              {scenarios.map((s, idx) => (
                <motion.button
                  layoutId={`card-${s.id}`}
                  key={s.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, type: "spring", stiffness: 300, damping: 20 }}
                  onClick={() => handleStart(s.id)}
                  className="scenario-card"
                >
                  <motion.div layoutId={`icon-${s.id}`} className="scenario-card-head">
                    <div className="scenario-icon-wrap">
                      <s.icon size={32} />
                    </div>
                    <h3 className="scenario-card-title">{s.label}</h3>
                    <div className="scenario-arrow-wrap">
                      <ArrowRight className="scenario-arrow" size={24} />
                    </div>
                  </motion.div>
                  
                  <p className="scenario-card-copy">{s.desc}</p>
                  
                  <div className="scenario-card-action">
                    <Play size={18} /> Start Simulation
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.section>
        ) : (
          activeData && (
            <motion.section
              layoutId={`card-${activeData.id}`}
              key="expanded"
              className="scenario-expanded"
            >
              <motion.div layoutId={`icon-${activeData.id}`} className="scenario-expanded-head">
                <div className="scenario-expanded-icon">
                  <activeData.icon size={32} />
                </div>
                <div className="scenario-expanded-copy">
                  <h3 className="scenario-expanded-title">{activeData.label}</h3>
                  <p className="scenario-expanded-subtitle">Interactive Simulation</p>
                </div>
              </motion.div>

              <div className="scenario-expanded-body">
                <Suspense fallback={<div className="scenario-loading">Loading simulation engine...</div>}>
                  <SimulationEngine />
                </Suspense>
              </div>
            </motion.section>
          )
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(ScenarioSelector);
