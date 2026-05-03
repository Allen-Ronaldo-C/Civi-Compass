import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Lock } from 'lucide-react';
import { useBadges } from '../context/BadgeContext';
import type { Badge } from '../data/badges';
import { BADGE_RARITY_COLORS } from '../data/badges';

interface BadgeDisplayProps {
  badgeId: string;
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
  className?: string;
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({
  badgeId,
  size = 'medium',
  showProgress = false,
  className = ''
}) => {
  const { badges, getBadgeProgress, isBadgeUnlocked } = useBadges();
  const [showUnlockAnimation, setShowUnlockAnimation] = useState(false);

  const badge = badges.find(b => b.id === badgeId);
  const isUnlocked = isBadgeUnlocked(badgeId);
  const progress = getBadgeProgress(badgeId);

  useEffect(() => {
    if (isUnlocked && badge) {
      const wasJustUnlocked = Date.now() - (badge.unlockedAt?.getTime() || 0) < 5000;
      if (wasJustUnlocked) {
        setShowUnlockAnimation(true);
        const timer = setTimeout(() => setShowUnlockAnimation(false), 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [isUnlocked, badge]);

  if (!badge) return null;

  const sizeClasses = {
    small: 'w-12 h-12 text-sm',
    medium: 'w-16 h-16 text-lg',
    large: 'w-20 h-20 text-2xl'
  };

  const rarityColors = BADGE_RARITY_COLORS[badge.rarity];

  return (
    <div className={`badge-display ${sizeClasses[size]} ${className}`}>
      <AnimatePresence>
        {showUnlockAnimation && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="badge-unlock-overlay"
          >
            <div className="badge-unlock-content">
              <Trophy className="animate-pulse" />
              <span>Unlocked!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className={`badge-icon ${isUnlocked ? 'unlocked' : 'locked'}`}
        style={{
          background: isUnlocked ? rarityColors.background : 'linear-gradient(135deg, #374151, #4b5563)',
          border: `2px solid ${isUnlocked ? rarityColors.border : '#6b7280'}`,
          boxShadow: isUnlocked ? `0 0 20px ${rarityColors.glow}` : 'none'
        }}
        whileHover={{ scale: 1.05, rotate: 5 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="badge-emoji">{badge.icon}</span>
        {!isUnlocked && <Lock className="badge-lock-icon" size={size === 'small' ? 12 : size === 'medium' ? 16 : 20} />}
      </motion.div>

      {showProgress && !isUnlocked && (
        <div className="badge-progress">
          <div className="progress-track">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{
                background: rarityColors.background
              }}
            />
          </div>
          <span className="progress-text">{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
};

interface BadgeCollectionProps {
  category?: Badge['category'];
  showLocked?: boolean;
  maxColumns?: number;
}

export const BadgeCollection: React.FC<BadgeCollectionProps> = ({
  category,
  showLocked = true,
  maxColumns = 5
}) => {
  const { badges } = useBadges();

  const filteredBadges = category 
    ? badges.filter(b => b.category === category)
    : badges;

  const displayBadges = showLocked 
    ? filteredBadges 
    : filteredBadges.filter(b => b.unlocked);

  return (
    <div className="badge-collection">
      <div 
        className="badge-grid"
        style={{
          gridTemplateColumns: `repeat(${Math.min(maxColumns, displayBadges.length)}, 1fr)`
        }}
      >
        {displayBadges.map((badge) => (
          <motion.div
            key={badge.id}
            className="badge-card"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 * displayBadges.indexOf(badge) }}
          >
            <BadgeDisplay 
              badgeId={badge.id} 
              size="large" 
              showProgress={!badge.unlocked}
            />
            <div className="badge-info">
              <h3 className="badge-title">{badge.title}</h3>
              <p className="badge-description">{badge.description}</p>
              <div className="badge-meta">
                <span className={`badge-rarity ${badge.rarity}`}>
                  {badge.rarity}
                </span>
                {badge.unlocked && badge.unlockedAt && (
                  <span className="badge-date">
                    {new Date(badge.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

interface BadgeUnlockToastProps {
  badge: Badge;
  onClose: () => void;
}

export const BadgeUnlockToast: React.FC<BadgeUnlockToastProps> = ({ badge, onClose }) => {
  const rarityColors = BADGE_RARITY_COLORS[badge.rarity];

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className="badge-unlock-toast"
      style={{
        background: rarityColors.background,
        borderLeft: `4px solid ${rarityColors.border}`
      }}
    >
      <div className="toast-content">
        <div className="toast-icon">
          <Trophy size={24} />
        </div>
        <div className="toast-text">
          <h4 className="toast-title">Badge Unlocked!</h4>
          <p className="toast-badge-name">{badge.title}</p>
          <p className="toast-description">{badge.description}</p>
        </div>
        <button 
          onClick={onClose}
          className="toast-close"
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
    </motion.div>
  );
};
