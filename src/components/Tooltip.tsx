import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { Info, HelpCircle, AlertCircle } from 'lucide-react';

interface TooltipProps {
  children: ReactNode;
  content: ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delay?: number;
  disabled?: boolean;
  variant?: 'default' | 'info' | 'warning';
  className?: string;
}

export function Tooltip({ 
  children, 
  content, 
  position = 'top', 
  delay = 300,
  disabled = false,
  variant = 'default',
  className = ''
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isHovered && !disabled) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, delay);
    } else {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      setIsVisible(false);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isHovered, delay, disabled]);

  useEffect(() => {
    if (isVisible && tooltipRef.current && triggerRef.current) {
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const triggerRect = triggerRef.current.getBoundingClientRect();
      
      // Adjust position to keep tooltip in viewport
      let top = 0;
      let left = 0;

      switch (position) {
        case 'top':
          top = triggerRect.top - tooltipRect.height - 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'bottom':
          top = triggerRect.bottom + 8;
          left = triggerRect.left + (triggerRect.width - tooltipRect.width) / 2;
          break;
        case 'left':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.left - tooltipRect.width - 8;
          break;
        case 'right':
          top = triggerRect.top + (triggerRect.height - tooltipRect.height) / 2;
          left = triggerRect.right + 8;
          break;
      }

      // Keep tooltip within viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const padding = 8;

      if (left < padding) {
        left = padding;
      } else if (left + tooltipRect.width > viewportWidth - padding) {
        left = viewportWidth - tooltipRect.width - padding;
      }

      if (top < padding) {
        top = padding;
      } else if (top + tooltipRect.height > viewportHeight - padding) {
        top = viewportHeight - tooltipRect.height - padding;
      }

      tooltipRef.current.style.top = `${top + window.scrollY}px`;
      tooltipRef.current.style.left = `${left + window.scrollX}px`;
    }
  }, [isVisible, position]);

  const getIcon = () => {
    switch (variant) {
      case 'info':
        return <Info size={14} />;
      case 'warning':
        return <AlertCircle size={14} />;
      default:
        return <HelpCircle size={14} />;
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        className={`tooltip-trigger ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {children}
      </div>
      
      {isVisible && !disabled && (
        <div
          ref={tooltipRef}
          className={`tooltip tooltip--${position} tooltip--${variant}`}
          role="tooltip"
        >
          <div className="tooltip-content">
            <div className="tooltip-icon">
              {getIcon()}
            </div>
            <div className="tooltip-text">
              {content}
            </div>
          </div>
          <div className="tooltip-arrow" />
        </div>
      )}
    </>
  );
}

// Hook for managing tooltips
export function useTooltips(enabled: boolean = true) {
  const [tooltips, setTooltips] = useState<Record<string, boolean>>({});

  const showTooltip = useCallback((id: string) => {
    if (enabled) {
      setTooltips(prev => ({ ...prev, [id]: true }));
    }
  }, [enabled]);

  const hideTooltip = useCallback((id: string) => {
    setTooltips(prev => ({ ...prev, [id]: false }));
  }, []);

  const isTooltipVisible = useCallback((id: string) => {
    return tooltips[id] || false;
  }, [tooltips]);

  return {
    showTooltip,
    hideTooltip,
    isTooltipVisible,
  };
}

// Progress indicator component
export function ProgressIndicator({ 
  current, 
  total, 
  showLabel = true,
  size = 'medium',
  color = 'primary'
}: {
  current: number;
  total: number;
  showLabel?: boolean;
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'success' | 'warning' | 'error';
}) {
  const percentage = Math.min(100, Math.max(0, (current / total) * 100));
  
  const sizeClasses = {
    small: 'h-1',
    medium: 'h-2',
    large: 'h-3',
  };

  const colorClasses = {
    primary: 'bg-gradient-to-r from-indigo-500 to-purple-500',
    success: 'bg-gradient-to-r from-green-500 to-emerald-500',
    warning: 'bg-gradient-to-r from-yellow-500 to-orange-500',
    error: 'bg-gradient-to-r from-red-500 to-pink-500',
  };

  return (
    <div className="progress-indicator">
      {showLabel && (
        <div className="progress-label">
          <span className="progress-current">{current}</span>
          <span className="progress-separator">/</span>
          <span className="progress-total">{total}</span>
          <span className="progress-percentage">({Math.round(percentage)}%)</span>
        </div>
      )}
      <div className={`progress-track ${sizeClasses[size]}`}>
        <div 
          className={`progress-fill ${sizeClasses[size]} ${colorClasses[color]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

// Step tracker component
export function StepTracker({ 
  steps, 
  currentStep, 
  completedSteps = [],
  onStepClick 
}: {
  steps: Array<{ id: string; label: string; optional?: boolean }>;
  currentStep: string;
  completedSteps?: string[];
  onStepClick?: (stepId: string) => void;
}) {
  const currentStepIndex = steps.findIndex(step => step.id === currentStep);
  
  return (
    <div className="step-tracker">
      <div className="step-tracker-line" />
      <div className="step-tracker-steps">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = step.id === currentStep;
          const isClickable = onStepClick && (isCompleted || index <= currentStepIndex);
          
          return (
            <div
              key={step.id}
              className={`step-tracker-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''} ${isClickable ? 'clickable' : ''}`}
              onClick={() => isClickable && onStepClick!(step.id)}
            >
              <div className="step-indicator">
                {isCompleted ? (
                  <div className="step-check">✓</div>
                ) : (
                  <div className="step-number">{index + 1}</div>
                )}
              </div>
              <div className="step-label">
                <span className="step-title">{step.label}</span>
                {step.optional && <span className="step-optional">Optional</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
