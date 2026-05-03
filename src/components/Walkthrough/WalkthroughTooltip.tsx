import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '../../hooks/useT';

interface TooltipProps {
  targetSelector: string;
  title: string;
  description: string;
  stepNumber: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  isFirst: boolean;
  isLast: boolean;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
}

export const WalkthroughTooltip: React.FC<TooltipProps> = ({
  targetSelector,
  title,
  description,
  stepNumber,
  totalSteps,
  onNext,
  onPrev,
  onSkip,
  isFirst,
  isLast,
  placement = 'auto'
}) => {
  const { t } = useT();
  const [position, setPosition] = useState({ top: 0, left: 0, arrow: 'top' });
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targetElement = document.querySelector(targetSelector);
    if (!targetElement) return;

    // Add highlight class to target
    targetElement.classList.add('tour-highlighted');

    // Calculate position
    const updatePosition = () => {
      const targetRect = targetElement.getBoundingClientRect();
      const tooltipWidth = 320;
      const tooltipHeight = 200;
      const arrowSize = 12;
      const margin = 16;

      let newTop = 0;
      let newLeft = 0;
      let newArrow = 'top';

      // Get viewport dimensions
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      // Calculate available space
      const spaceAbove = targetRect.top;
      const spaceBelow = viewportHeight - targetRect.bottom;
      const spaceLeft = targetRect.left;
      const spaceRight = viewportWidth - targetRect.right;

      // Determine best placement
      if (placement === 'auto') {
        if (spaceBelow >= tooltipHeight + margin) {
          newArrow = 'top';
          newTop = targetRect.bottom + arrowSize;
          newLeft = targetRect.left + (targetRect.width - tooltipWidth) / 2;
        } else if (spaceAbove >= tooltipHeight + margin) {
          newArrow = 'bottom';
          newTop = targetRect.top - tooltipHeight - arrowSize;
          newLeft = targetRect.left + (targetRect.width - tooltipWidth) / 2;
        } else if (spaceRight >= tooltipWidth + margin) {
          newArrow = 'left';
          newTop = targetRect.top + (targetRect.height - tooltipHeight) / 2;
          newLeft = targetRect.right + arrowSize;
        } else if (spaceLeft >= tooltipWidth + margin) {
          newArrow = 'right';
          newTop = targetRect.top + (targetRect.height - tooltipHeight) / 2;
          newLeft = targetRect.left - tooltipWidth - arrowSize;
        } else {
          // Fallback: place below
          newArrow = 'top';
          newTop = targetRect.bottom + arrowSize;
          newLeft = targetRect.left + (targetRect.width - tooltipWidth) / 2;
        }
      } else {
        // Use specified placement
        switch (placement) {
          case 'top':
            newArrow = 'bottom';
            newTop = targetRect.top - tooltipHeight - arrowSize;
            newLeft = targetRect.left + (targetRect.width - tooltipWidth) / 2;
            break;
          case 'bottom':
            newArrow = 'top';
            newTop = targetRect.bottom + arrowSize;
            newLeft = targetRect.left + (targetRect.width - tooltipWidth) / 2;
            break;
          case 'left':
            newArrow = 'right';
            newTop = targetRect.top + (targetRect.height - tooltipHeight) / 2;
            newLeft = targetRect.left - tooltipWidth - arrowSize;
            break;
          case 'right':
            newArrow = 'left';
            newTop = targetRect.top + (targetRect.height - tooltipHeight) / 2;
            newLeft = targetRect.right + arrowSize;
            break;
        }
      }

      // Keep tooltip within viewport bounds
      newLeft = Math.max(margin, Math.min(newLeft, viewportWidth - tooltipWidth - margin));
      newTop = Math.max(margin, Math.min(newTop, viewportHeight - tooltipHeight - margin));

      setPosition({ top: newTop, left: newLeft, arrow: newArrow });

      // Scroll target into view if needed
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center'
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition);
      targetElement.classList.remove('tour-highlighted');
    };
  }, [targetSelector, placement]);

  const getArrowStyle = () => {
    const arrowSize = 12;
    switch (position.arrow) {
      case 'top':
        return {
          top: -arrowSize,
          left: '50%',
          transform: 'translateX(-50%)',
          borderTop: 'none',
          borderBottom: `${arrowSize}px solid white`,
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`
        };
      case 'bottom':
        return {
          bottom: -arrowSize,
          left: '50%',
          transform: 'translateX(-50%)',
          borderBottom: 'none',
          borderTop: `${arrowSize}px solid white`,
          borderLeft: `${arrowSize}px solid transparent`,
          borderRight: `${arrowSize}px solid transparent`
        };
      case 'left':
        return {
          left: -arrowSize,
          top: '50%',
          transform: 'translateY(-50%)',
          borderLeft: 'none',
          borderRight: `${arrowSize}px solid white`,
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`
        };
      case 'right':
        return {
          right: -arrowSize,
          top: '50%',
          transform: 'translateY(-50%)',
          borderRight: 'none',
          borderLeft: `${arrowSize}px solid white`,
          borderTop: `${arrowSize}px solid transparent`,
          borderBottom: `${arrowSize}px solid transparent`
        };
      default:
        return {};
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="walkthrough-tooltip"
        style={{
          position: 'fixed',
          top: position.top,
          left: position.left,
          width: '320px',
          zIndex: 10001
        }}
      >
        <div className="tooltip-arrow" style={getArrowStyle()} />
        
        <div className="tooltip-content">
          <div className="tooltip-header">
            <div className="tooltip-progress">
              <span className="step-indicator">
                {stepNumber + 1} {t("tour_step_of")} {totalSteps}
              </span>
              <div className="progress-dots">
                {Array.from({ length: totalSteps }).map((_, i) => (
                  <div
                    key={i}
                    className={`dot ${i === stepNumber ? 'active' : ''}`}
                  />
                ))}
              </div>
            </div>
            <button
              onClick={onSkip}
              className="tooltip-close"
              aria-label="Skip tour"
            >
              <X size={16} />
            </button>
          </div>

          <div className="tooltip-body">
            <h3 className="tooltip-title">{title}</h3>
            <p className="tooltip-description">{description}</p>
          </div>

          <div className="tooltip-actions">
            {!isFirst && (
              <button
                onClick={onPrev}
                className="tooltip-btn secondary"
              >
                <ChevronLeft size={16} />
                {t("tour_prev")}
              </button>
            )}
            
            <button
              onClick={onSkip}
              className="tooltip-btn ghost"
            >
              {t("tour_skip")}
            </button>

            <button
              onClick={onNext}
              className="tooltip-btn primary"
            >
              {isLast ? t("tour_finish") : t("tour_next")}
              {!isLast && <ChevronRight size={16} />}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
