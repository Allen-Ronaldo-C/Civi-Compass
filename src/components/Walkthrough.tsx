import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lightbulb, ChevronRight, ChevronLeft, HelpCircle } from 'lucide-react';

const steps = [
  { 
    title: "Welcome to Election Guardian!", 
    content: "I'm your guide. Let's take a quick tour of your new dashboard.",
  },
  { 
    title: "Update Your Profile", 
    content: "Start by filling out your details in the 'User Context' section to check your eligibility.",
  },
  { 
    title: "Readiness Score", 
    content: "Watch your Vote Readiness Score increase as you complete your profile and action steps.",
  },
  { 
    title: "Your Action Plan", 
    content: "Based on your data, we'll generate a personalized 3-step action plan to help you get vote-ready.",
  },
  { 
    title: "Simulate Scenarios", 
    content: "Quickly handle common issues like a lost ID or moving cities with interactive scenario cards.",
  },
  { 
    title: "Ask the AI", 
    content: "Have specific questions? Chat with our AI Assistant for non-political, process-oriented guidance.",
  }
];

const Walkthrough: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [showTrigger, setShowTrigger] = useState(false);

  useEffect(() => {
    const hasSeen = localStorage.getItem('walkthrough_seen');
    if (!hasSeen) {
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    } else {
      setShowTrigger(true);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setShowTrigger(true);
    localStorage.setItem('walkthrough_seen', 'true');
  };

  const startTour = () => {
    setCurrentStep(0);
    setIsVisible(true);
    setShowTrigger(false);
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1);
    else handleClose();
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  return (
    <>
      <AnimatePresence>
        {showTrigger && !isVisible && (
          <motion.button
            initial={{ opacity: 0, scale: 0.5, right: -50 }}
            animate={{ opacity: 1, scale: 1, right: 24 }}
            exit={{ opacity: 0, scale: 0.5, right: -50 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={startTour}
            className="walkthrough-trigger"
            aria-label="Start Tour"
          >
            <HelpCircle size={28} />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="walkthrough-panel"
          >
            <button 
              onClick={handleClose}
              className="walkthrough-close"
            >
              <X size={16} />
            </button>

            <div className="walkthrough-head">
              <div className="walkthrough-icon">
                <Lightbulb size={24} />
              </div>
              <h3 className="walkthrough-title">{steps[currentStep].title}</h3>
            </div>

            <p className="walkthrough-copy">
              {steps[currentStep].content}
            </p>

            <div className="walkthrough-footer">
              <div className="walkthrough-dots">
                {steps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`walkthrough-dot ${i === currentStep ? 'walkthrough-dot--active' : ''}`}
                  />
                ))}
              </div>
              
              <div className="walkthrough-actions">
                {currentStep > 0 && (
                  <button 
                    onClick={prevStep}
                    className="btn btn-secondary walkthrough-back"
                  >
                    <ChevronLeft size={18} />
                  </button>
                )}
                <button 
                  onClick={nextStep}
                  className="btn btn-primary walkthrough-next"
                >
                  {currentStep === steps.length - 1 ? "Finish Tour" : "Next"} <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Walkthrough;
