import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Flame, Target, Star, Award, TrendingUp, Handshake } from 'lucide-react';
import { useBadges } from '../context/BadgeContext';
import { BadgeCollection, BadgeDisplay } from '../components/BadgeDisplay';
import { StreakCounter, StreakCalendar } from '../components/StreakCounter';
import { useT } from '../hooks/useT';

export const BadgesPage: React.FC = () => {
  const { t } = useT();
  const { totalUnlocked, currentStreak, newlyUnlockedBadges, clearNewlyUnlocked } = useBadges();
  const [activeTab, setActiveTab] = useState<'all' | 'achievement' | 'progress' | 'social' | 'skill'>('all');

  const categories = [
    { id: 'all', label: t('badge_tab_all'), icon: Trophy },
    { id: 'achievement', label: t('badge_tab_achievements'), icon: Target },
    { id: 'progress', label: t('badge_tab_progress'), icon: TrendingUp },
    { id: 'social', label: t('badge_tab_social'), icon: Handshake },
    { id: 'skill', label: t('badge_tab_skills'), icon: Star },
  ];

  const categoryIcons = {
    achievement: Target,
    progress: TrendingUp,
    social: Handshake,
    skill: Star,
  };

  return (
    <div className="badges-page">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="badges-header"
      >
        <div className="badges-hero">
          <div className="badges-hero-icon">
            <Trophy size={48} />
          </div>
          <h1 className="badges-title">{t("badge_title")}</h1>
          <p className="badges-subtitle">
            {t("badge_subtitle")}
          </p>
        </div>

        <div className="badges-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <Trophy className="text-yellow-500" size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{totalUnlocked}</div>
              <div className="stat-label">{t("badge_unlocked_count")}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Flame className="text-orange-500" size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{currentStreak}</div>
              <div className="stat-label">{t("badge_your_streak")}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Award className="text-purple-500" size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{Math.round((totalUnlocked / 10) * 100)}%</div>
              <div className="stat-label">{t("badge_completion")}</div>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="badges-content"
      >
        <div className="badges-tabs">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                className={`badges-tab ${activeTab === category.id ? 'active' : ''}`}
                onClick={() => setActiveTab(category.id as any)}
              >
                <Icon size={16} />
                <span>{category.label}</span>
              </button>
            );
          })}
        </div>

        <div className="badges-main">
          <div className="badges-sidebar">
            <div className="streak-section">
              <h3 className="section-title">
                <Flame size={20} />
                {t("badge_your_streak")}
              </h3>
              <StreakCounter size="medium" showDetails={true} />
              <StreakCalendar />
            </div>

            {newlyUnlockedBadges.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="new-badges"
              >
                <div className="new-badges-header">
                  <h4 className="new-badges-title">{newlyUnlockedBadges.length > 0 ? `${newlyUnlockedBadges.length} New Badges!` : 'No New Badges'}</h4>
                  <button
                    onClick={clearNewlyUnlocked}
                    className="clear-new-badges"
                  >
                    {t("badge_clear")}
                  </button>
                </div>
                <div className="new-badges-list">
                  {newlyUnlockedBadges.map((badge) => (
                    <div key={badge.id} className="new-badge-item">
                      <BadgeDisplay badgeId={badge.id} size="small" />
                      <div className="new-badge-info">
                        <span className="new-badge-name">{badge.title}</span>
                        <span className="new-badge-time">
                          {t("badge_just_now")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="badges-grid-section">
            {activeTab === 'all' && (
              <div className="all-badges">
                <h3 className="section-title">All Badges</h3>
                <BadgeCollection showLocked={true} maxColumns={4} />
              </div>
            )}

            {activeTab !== 'all' && (
              <div className="category-badges">
                <h3 className="section-title">
                  {categoryIcons[activeTab] && React.createElement(categoryIcons[activeTab], { size: 20 })}
                  {categories.find(c => c.id === activeTab)?.label}
                </h3>
                <BadgeCollection 
                  category={activeTab} 
                  showLocked={true} 
                  maxColumns={4} 
                />
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
