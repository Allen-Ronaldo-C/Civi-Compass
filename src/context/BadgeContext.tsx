import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Badge } from '../data/badges';
import { BADGES, createBadge } from '../data/badges';

interface BadgeContextType {
  badges: Badge[];
  unlockedBadges: Badge[];
  newlyUnlockedBadges: Badge[];
  unlockBadge: (badgeId: string) => void;
  getBadgeProgress: (badgeId: string) => number;
  isBadgeUnlocked: (badgeId: string) => boolean;
  clearNewlyUnlocked: () => void;
  totalUnlocked: number;
  currentStreak: number;
  updateStreak: () => void;
}

const BadgeContext = createContext<BadgeContextType | undefined>(undefined);

export function BadgeProvider({ children }: { children: React.ReactNode }) {
  const [badges, setBadges] = useState<Badge[]>(() => {
    // Initialize badges from localStorage or create default unlocked versions
    const savedBadges = localStorage.getItem('vsa_badges');
    if (savedBadges) {
      try {
        const parsed = JSON.parse(savedBadges);
        return parsed.map((badge: any) => ({
          ...badge,
          unlockedAt: badge.unlockedAt ? new Date(badge.unlockedAt) : undefined
        }));
      } catch {
        // Fallback to default
        return BADGES.map(b => ({ ...b, unlocked: false }));
      }
    }
    return BADGES.map(b => ({ ...b, unlocked: false }));
  });

  const [newlyUnlockedBadges, setNewlyUnlockedBadges] = useState<Badge[]>([]);
  const [currentStreak, setCurrentStreak] = useState(() => {
    const saved = localStorage.getItem('vsa_streak');
    return saved ? parseInt(saved) : 0;
  });

  // Save badges to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('vsa_badges', JSON.stringify(badges));
  }, [badges]);

  // Save streak to localStorage
  useEffect(() => {
    localStorage.setItem('vsa_streak', currentStreak.toString());
  }, [currentStreak]);

  const unlockBadge = useCallback((badgeId: string) => {
    setBadges(prevBadges => {
      const existingBadge = prevBadges.find(b => b.id === badgeId);
      if (existingBadge && !existingBadge.unlocked) {
        const unlockedBadge = createBadge(badgeId);
        const newBadges = prevBadges.map(b => 
          b.id === badgeId ? unlockedBadge : b
        );
        
        // Add to newly unlocked badges
        setNewlyUnlockedBadges(prev => [...prev, unlockedBadge]);
        
        return newBadges;
      }
      return prevBadges;
    });
  }, []);

  const getBadgeProgressCallback = useCallback((badgeId: string) => {
    // For now, return 0 if not unlocked, 100 if unlocked
    // In a real app with Firebase, this would calculate based on user stats
    const badge = badges.find(b => b.id === badgeId);
    return badge?.unlocked ? 100 : 0;
  }, [badges]);

  const isBadgeUnlocked = useCallback((badgeId: string) => {
    const badge = badges.find(b => b.id === badgeId);
    return badge?.unlocked || false;
  }, [badges]);

  const clearNewlyUnlocked = useCallback(() => {
    setNewlyUnlockedBadges([]);
  }, []);

  const updateStreak = useCallback(() => {
    const lastLogin = localStorage.getItem('vsa_last_login');
    const today = new Date().toDateString();
    
    if (lastLogin !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();
      
      if (lastLogin === yesterdayString) {
        // Consecutive day
        setCurrentStreak(prev => prev + 1);
      } else {
        // Reset streak (not consecutive)
        setCurrentStreak(1);
      }
      
      localStorage.setItem('vsa_last_login', today);
    }
  }, []);

  // Check for automatic badge unlocks based on streak
  useEffect(() => {
    if (currentStreak >= 3 && !isBadgeUnlocked('on_fire')) {
      unlockBadge('on_fire');
    }
  }, [currentStreak, isBadgeUnlocked, unlockBadge]);

  const unlockedBadges = badges.filter(b => b.unlocked);
  const totalUnlocked = unlockedBadges.length;

  const value: BadgeContextType = {
    badges,
    unlockedBadges,
    newlyUnlockedBadges,
    unlockBadge,
    getBadgeProgress: getBadgeProgressCallback,
    isBadgeUnlocked,
    clearNewlyUnlocked,
    totalUnlocked,
    currentStreak,
    updateStreak,
  };

  return (
    <BadgeContext.Provider value={value}>
      {children}
    </BadgeContext.Provider>
  );
}

export function useBadges() {
  const context = useContext(BadgeContext);
  if (!context) {
    throw new Error('useBadges must be used within BadgeProvider');
  }
  return context;
}
