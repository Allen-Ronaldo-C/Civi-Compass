import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { WalkthroughTooltip } from './WalkthroughTooltip';
import { useWalkthrough } from './WalkthroughProvider';
import { getCurrentStep } from '../../data/tourSteps';

export const WalkthroughOverlay: React.FC = () => {
  const { isActive, currentStep, nextStep, prevStep, skipTour } = useWalkthrough();
  const location = useLocation();
  const [currentRouteStep, setCurrentRouteStep] = useState(0);

  // Update current step based on route
  useEffect(() => {
    const step = getCurrentStep(currentStep, location.pathname);
    if (step) {
      setCurrentRouteStep(currentStep);
    } else if (isActive) {
      // Skip to next step if current step doesn't match route
      nextStep();
    }
  }, [currentStep, location.pathname, isActive, nextStep]);

  if (!isActive) return null;

  const step = getCurrentStep(currentStep, location.pathname);
  if (!step) return null;

  const routeTotalSteps = 10; // Fixed total steps for now
  const isFirst = currentRouteStep === 0;
  const isLast = currentRouteStep === routeTotalSteps - 1;

  return (
    <>
      {/* Backdrop overlay */}
      <div className="tour-backdrop" />
      
      {/* Tooltip */}
      <WalkthroughTooltip
        targetSelector={step.targetSelector}
        title={step.title}
        description={step.description}
        stepNumber={currentRouteStep}
        totalSteps={routeTotalSteps}
        onNext={nextStep}
        onPrev={prevStep}
        onSkip={skipTour}
        isFirst={isFirst}
        isLast={isLast}
        placement={step.placement}
      />
    </>
  );
};
