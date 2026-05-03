export interface Badge {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'rare' | 'legendary';
  category: 'achievement' | 'progress' | 'social' | 'skill';
}

export const BADGES: Omit<Badge, 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'first_vote',
    icon: '🗳️',
    title: 'First Vote',
    description: 'Complete your first simulation',
    rarity: 'common',
    category: 'achievement'
  },
  {
    id: 'perfect_score',
    icon: '💯',
    title: 'Perfect Score',
    description: 'Score 100/100 in any simulation',
    rarity: 'rare',
    category: 'skill'
  },
  {
    id: 'on_fire',
    icon: '🔥',
    title: 'On Fire',
    description: '3-day login streak',
    rarity: 'rare',
    category: 'progress'
  },
  {
    id: 'democracy_champion',
    icon: '🌟',
    title: 'Democracy Champion',
    description: 'Complete all 3 scenarios',
    rarity: 'legendary',
    category: 'achievement'
  },
  {
    id: 'multilingual',
    icon: '🌍',
    title: 'Multilingual',
    description: 'Play in all 3 languages (EN, HI, TA)',
    rarity: 'rare',
    category: 'achievement'
  },
  {
    id: 'speed_voter',
    icon: '⚡',
    title: 'Speed Voter',
    description: 'Complete simulation in under 2 minutes',
    rarity: 'rare',
    category: 'skill'
  },
  {
    id: 'no_mistakes',
    icon: '🎯',
    title: 'No Mistakes',
    description: 'Complete with zero incorrect choices',
    rarity: 'rare',
    category: 'skill'
  },
  {
    id: 'civic_scholar',
    icon: '📚',
    title: 'Civic Scholar',
    description: 'Play 10 total simulations',
    rarity: 'common',
    category: 'progress'
  },
  {
    id: 'top_voter',
    icon: '🏆',
    title: 'Top Voter',
    description: 'Achieve top 10 on leaderboard',
    rarity: 'legendary',
    category: 'achievement'
  },
  {
    id: 'community_voice',
    icon: '🤝',
    title: 'Community Voice',
    description: 'Share score card 3 times',
    rarity: 'common',
    category: 'social'
  }
];

export const BADGE_RARITY_COLORS = {
  common: {
    border: '#6b7280',
    background: 'linear-gradient(135deg, #6b7280, #9ca3af)',
    glow: 'rgba(107, 114, 128, 0.3)'
  },
  rare: {
    border: '#3b82f6',
    background: 'linear-gradient(135deg, #3b82f6, #60a5fa)',
    glow: 'rgba(59, 130, 246, 0.3)'
  },
  legendary: {
    border: '#f59e0b',
    background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    glow: 'rgba(245, 158, 11, 0.3)'
  }
};

export function createBadge(id: string, unlockedAt?: Date): Badge {
  const badgeTemplate = BADGES.find(b => b.id === id);
  if (!badgeTemplate) {
    throw new Error(`Badge with id ${id} not found`);
  }
  
  return {
    ...badgeTemplate,
    unlocked: true,
    unlockedAt: unlockedAt || new Date()
  };
}

export function getBadgeProgress(badgeId: string, userStats: any): number {
  // Calculate progress percentage for each badge
  switch (badgeId) {
    case 'first_vote':
      return userStats.totalSimulations > 0 ? 100 : 0;
    
    case 'perfect_score':
      return userStats.hasPerfectScore ? 100 : 0;
    
    case 'on_fire':
      return Math.min((userStats.currentStreak / 3) * 100, 100);
    
    case 'democracy_champion':
      const completedScenarios = userStats.completedScenarios || [];
      return Math.min((completedScenarios.length / 3) * 100, 100);
    
    case 'multilingual':
      const languagesUsed = userStats.languagesUsed || [];
      return Math.min((languagesUsed.length / 3) * 100, 100);
    
    case 'speed_voter':
      return userStats.fastestTime < 120 ? 100 : 0;
    
    case 'no_mistakes':
      return userStats.hasZeroMistakes ? 100 : 0;
    
    case 'civic_scholar':
      return Math.min((userStats.totalSimulations / 10) * 100, 100);
    
    case 'top_voter':
      return userStats.isTopTen ? 100 : 0;
    
    case 'community_voice':
      return Math.min((userStats.sharesCount / 3) * 100, 100);
    
    default:
      return 0;
  }
}

export function checkBadgeUnlock(badgeId: string, userStats: any): boolean {
  return getBadgeProgress(badgeId, userStats) >= 100;
}
