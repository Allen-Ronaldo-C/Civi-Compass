import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Calendar, TrendingUp } from 'lucide-react';
import { useBadges } from '../context/BadgeContext';

interface StreakCounterProps {
  size?: 'small' | 'medium' | 'large';
  showDetails?: boolean;
  className?: string;
}

export const StreakCounter: React.FC<StreakCounterProps> = ({
  size = 'medium',
  showDetails = false,
  className = ''
}) => {
  const { currentStreak, updateStreak, isBadgeUnlocked } = useBadges();
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastStreak, setLastStreak] = useState(currentStreak);

  useEffect(() => {
    // Update streak on component mount
    updateStreak();
  }, [updateStreak]);

  useEffect(() => {
    // Trigger animation when streak changes
    if (currentStreak > lastStreak) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 1000);
      setLastStreak(currentStreak);
      return () => clearTimeout(timer);
    }
  }, [currentStreak, lastStreak]);

  const sizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-lg'
  };

  const iconSizes = {
    small: 16,
    medium: 20,
    large: 24
  };

  const getStreakColor = () => {
    if (currentStreak >= 30) return 'text-purple-500';
    if (currentStreak >= 14) return 'text-orange-500';
    if (currentStreak >= 7) return 'text-yellow-500';
    if (currentStreak >= 3) return 'text-green-500';
    return 'text-gray-500';
  };

  const getStreakMessage = () => {
    if (currentStreak === 0) return 'Start your streak!';
    if (currentStreak === 1) return 'Great start!';
    if (currentStreak === 3) return 'On fire! 🔥';
    if (currentStreak === 7) return 'One week streak!';
    if (currentStreak === 14) return 'Two weeks! Amazing!';
    if (currentStreak === 30) return 'One month! You\'re incredible!';
    if (currentStreak > 30) return `${currentStreak} days! Legendary!`;
    return `${currentStreak} day streak`;
  };

  const getNextMilestone = () => {
    if (currentStreak < 3) return 3;
    if (currentStreak < 7) return 7;
    if (currentStreak < 14) return 14;
    if (currentStreak < 30) return 30;
    return currentStreak + 30;
  };

  return (
    <div className={`streak-counter ${sizeClasses[size]} ${className}`}>
      <div className="streak-display">
        <AnimatePresence>
          {isAnimating && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="streak-boost"
            >
              <TrendingUp size={iconSizes[size]} />
              <span>+1</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          className="streak-icon"
          animate={{
            scale: currentStreak > 0 ? [1, 1.1, 1] : 1,
            rotate: currentStreak > 0 ? [0, 5, -5, 0] : 0
          }}
          transition={{
            duration: 2,
            repeat: currentStreak > 0 ? Infinity : undefined,
            repeatDelay: 3
          }}
        >
          <Flame 
            size={iconSizes[size]} 
            className={getStreakColor()}
          />
        </motion.div>

        <div className="streak-info">
          <motion.span
            className={`streak-number ${currentStreak > 0 ? getStreakColor() : 'text-gray-500'}`}
            key={currentStreak}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            {currentStreak}
          </motion.span>
          <span className="streak-label">
            {currentStreak === 1 ? 'day' : 'days'}
          </span>
        </div>
      </div>

      {showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="streak-details"
        >
          <div className="streak-message">
            {getStreakMessage()}
          </div>
          
          {currentStreak < getNextMilestone() && (
            <div className="streak-progress">
              <div className="progress-info">
                <Calendar size={14} />
                <span>{getNextMilestone() - currentStreak} days to next milestone</span>
              </div>
              <div className="progress-bar">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${(currentStreak / getNextMilestone()) * 100}%` 
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                />
              </div>
            </div>
          )}

          {isBadgeUnlocked('on_fire') && (
            <div className="streak-badge">
              <span className="badge-icon">🔥</span>
              <span>On Fire Badge Earned!</span>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

interface StreakCalendarProps {
  className?: string;
}

export const StreakCalendar: React.FC<StreakCalendarProps> = ({ className = '' }) => {
  const { currentStreak } = useBadges();
  const [calendarDays, setCalendarDays] = useState<Date[]>([]);

  useEffect(() => {
    // Generate last 30 days for calendar view
    const days: Date[] = [];
    const today = new Date();
    
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      days.push(date);
    }
    
    setCalendarDays(days);
  }, []);

  const getDayStatus = (date: Date) => {
    const today = new Date();
    const dayDiff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (dayDiff < currentStreak) {
      return 'active';
    } else if (dayDiff === currentStreak) {
      return 'current';
    } else {
      return 'inactive';
    }
  };

  return (
    <div className={`streak-calendar ${className}`}>
      <h3 className="calendar-title">30-Day Activity</h3>
      <div className="calendar-grid">
        {calendarDays.map((date, index) => (
          <motion.div
            key={date.toISOString()}
            className={`calendar-day ${getDayStatus(date)}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.02 }}
            title={date.toLocaleDateString()}
          >
            <span className="day-number">
              {date.getDate()}
            </span>
          </motion.div>
        ))}
      </div>
      
      <div className="calendar-legend">
        <div className="legend-item">
          <div className="legend-color active"></div>
          <span>Active</span>
        </div>
        <div className="legend-item">
          <div className="legend-color current"></div>
          <span>Today</span>
        </div>
        <div className="legend-item">
          <div className="legend-color inactive"></div>
          <span>Inactive</span>
        </div>
      </div>
    </div>
  );
};
