import React, { createContext, useContext, useState, useEffect } from 'react';

interface WalkthroughContextType {
  isActive: boolean;
  currentStep: number;
  totalSteps: number;
  startTour: () => void;
  nextStep: () => void;
  prevStep: () => void;
  skipTour: () => void;
  finishTour: () => void;
}

const WalkthroughContext = createContext<WalkthroughContextType | undefined>(undefined);

export const WalkthroughProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const totalSteps = 14;

  // Check if tour was completed before
  useEffect(() => {
    const tourDone = localStorage.getItem('vsa_tour_done');
    if (!tourDone) {
      // Auto-start tour after 1.5 seconds delay
      const timer = setTimeout(() => {
        startTour();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = () => {
    setIsActive(true);
    setCurrentStep(0);
    document.body.classList.add('tour-active');
  };

  const nextStep = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishTour();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipTour = () => {
    setIsActive(false);
    setCurrentStep(0);
    document.body.classList.remove('tour-active');
    document.body.classList.remove('tour-highlighted');
    
    // Remove any existing highlights
    const highlighted = document.querySelector('.tour-highlighted');
    if (highlighted) {
      highlighted.classList.remove('tour-highlighted');
    }
  };

  const finishTour = () => {
    setIsActive(false);
    setCurrentStep(0);
    localStorage.setItem('vsa_tour_done', 'true');
    document.body.classList.remove('tour-active');
    document.body.classList.remove('tour-highlighted');
    
    // Remove any existing highlights
    const highlighted = document.querySelector('.tour-highlighted');
    if (highlighted) {
      highlighted.classList.remove('tour-highlighted');
    }

    // Show celebration toast
    showToast("You're ready to vote! 🎉");
  };

  const showToast = (message: string) => {
    // Create toast element
    const toast = document.createElement('div');
    toast.className = 'tour-toast';
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      padding: 12px 24px;
      border-radius: 12px;
      font-weight: 600;
      z-index: 10000;
      animation: slideUp 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideDown 0.3s ease';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 3000);
  };

  return (
    <WalkthroughContext.Provider value={{
      isActive,
      currentStep,
      totalSteps,
      startTour,
      nextStep,
      prevStep,
      skipTour,
      finishTour
    }}>
      {children}
    </WalkthroughContext.Provider>
  );
};

export const useWalkthrough = () => {
  const context = useContext(WalkthroughContext);
  if (context === undefined) {
    throw new Error('useWalkthrough must be used within a WalkthroughProvider');
  }
  return context;
};
