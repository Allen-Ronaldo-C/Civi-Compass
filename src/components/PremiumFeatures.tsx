import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Volume2, 
  VolumeX, 
  Trophy, 
  Star, 
  Target, 
  Zap,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { useVoiceGuidance } from '../hooks/useVoiceGuidance';
import { useGamification } from '../hooks/useVoiceGuidance';
import { useDecisionImpact } from '../hooks/useVoiceGuidance';
import { Tooltip } from './Tooltip';

export function VoiceGuidancePanel() {
  const { isSupported, isSpeaking, settings, availableVoices, speak, stop, updateSettings } = useVoiceGuidance();

  if (!isSupported) {
    return (
      <div className="premium-panel voice-panel">
        <div className="premium-panel-header">
          <Volume2 size={20} />
          <h3>Voice Guidance</h3>
        </div>
        <p className="premium-panel-unsupported">
          Voice guidance is not supported in your browser.
        </p>
      </div>
    );
  }

  return (
    <div className="premium-panel voice-panel">
      <div className="premium-panel-header">
        <Volume2 size={20} />
        <h3>Voice Guidance</h3>
        <button 
          className={`voice-toggle ${settings.enabled ? 'enabled' : 'disabled'}`}
          onClick={() => updateSettings({ enabled: !settings.enabled })}
        >
          {settings.enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </div>

      <AnimatePresence>
        {settings.enabled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="voice-controls"
          >
            <div className="voice-settings">
              <div className="voice-setting">
                <label htmlFor="voice-rate">Speed</label>
                <input
                  id="voice-rate"
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={settings.rate}
                  onChange={(e) => updateSettings({ rate: parseFloat(e.target.value) })}
                />
                <span>{settings.rate.toFixed(1)}x</span>
              </div>

              <div className="voice-setting">
                <label htmlFor="voice-pitch">Pitch</label>
                <input
                  id="voice-pitch"
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={settings.pitch}
                  onChange={(e) => updateSettings({ pitch: parseFloat(e.target.value) })}
                />
                <span>{settings.pitch.toFixed(1)}</span>
              </div>

              <div className="voice-setting">
                <label htmlFor="voice-volume">Volume</label>
                <input
                  id="voice-volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.volume}
                  onChange={(e) => updateSettings({ volume: parseFloat(e.target.value) })}
                />
                <span>{Math.round(settings.volume * 100)}%</span>
              </div>

              <div className="voice-setting">
                <label htmlFor="voice-select">Voice</label>
                <select
                  id="voice-select"
                  value={settings.voice || ''}
                  onChange={(e) => updateSettings({ voice: e.target.value })}
                >
                  {availableVoices.map((voice) => (
                    <option key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="voice-test">
              <button
                className="btn btn-secondary"
                onClick={() => speak("Hello! This is a test of the voice guidance system.")}
                disabled={isSpeaking}
              >
                <Volume2 size={16} />
                Test Voice
              </button>
              {isSpeaking && (
                <button className="btn btn-secondary" onClick={stop}>
                  Stop
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function GamificationPanel() {
  const { state: gamificationState } = useGamification();
  
  const levelProgress = (gamificationState.points % 100);

  return (
    <div className="premium-panel gamification-panel">
      <div className="premium-panel-header">
        <Trophy size={20} />
        <h3>Progress & Achievements</h3>
      </div>

      <div className="gamification-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Star className="text-yellow-500" size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{gamificationState.points}</div>
            <div className="stat-label">Points</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Target className="text-purple-500" size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">Level {gamificationState.level}</div>
            <div className="stat-label">Current Level</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <Zap className="text-orange-500" size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{gamificationState.streak}</div>
            <div className="stat-label">Day Streak</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp className="text-green-500" size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{Math.round(gamificationState.averageScore)}%</div>
            <div className="stat-label">Avg Score</div>
          </div>
        </div>
      </div>

      <div className="level-progress">
        <div className="level-info">
          <span>Level {gamificationState.level}</span>
          <span>{levelProgress}/100 to Level {gamificationState.level + 1}</span>
        </div>
        <div className="progress-track">
          <motion.div 
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${levelProgress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="achievements">
        <h4>Recent Achievements</h4>
        <div className="achievement-list">
          {gamificationState.achievements.slice(0, 3).map((achievement) => (
            <Tooltip
              key={achievement.id}
              content={`${achievement.description} (${achievement.progress}/${achievement.maxProgress})`}
              position="top"
            >
              <div className={`achievement-badge ${achievement.unlockedAt ? 'unlocked' : 'locked'}`}>
                <div className="achievement-icon">{achievement.icon}</div>
                <div className="achievement-progress">
                  <div 
                    className="achievement-progress-fill"
                    style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                  />
                </div>
              </div>
            </Tooltip>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DecisionImpactPanel({ impacts }: { impacts: any[] }) {
  const { getImpactSummary } = useDecisionImpact();
  const summary = getImpactSummary();

  if (!summary || summary.totalDecisions === 0) {
    return (
      <div className="premium-panel impact-panel">
        <div className="premium-panel-header">
          <Target size={20} />
          <h3>Decision Impact</h3>
        </div>
        <p className="premium-panel-empty">
          Complete some simulations to see your decision impact analysis.
        </p>
      </div>
    );
  }

  const getOverallImpactColor = (impact: string) => {
    switch (impact) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'needs_improvement': return 'text-orange-500';
      default: return 'text-gray-500';
    }
  };

  const getOverallImpactIcon = (impact: string) => {
    switch (impact) {
      case 'excellent': return <Trophy size={16} />;
      case 'good': return <CheckCircle size={16} />;
      case 'needs_improvement': return <AlertCircle size={16} />;
      default: return <Info size={16} />;
    }
  };

  return (
    <div className="premium-panel impact-panel">
      <div className="premium-panel-header">
        <Target size={20} />
        <h3>Decision Impact Analysis</h3>
      </div>

      <div className="impact-summary">
        <div className="impact-overall">
          <div className={`impact-overall-score ${getOverallImpactColor(summary.overallImpact)}`}>
            {getOverallImpactIcon(summary.overallImpact)}
            <span>{summary.overallImpact.replace('_', ' ').toUpperCase()}</span>
          </div>
          <div className="impact-metrics">
            <div className="impact-metric">
              <span className="metric-value">{summary.totalDecisions}</span>
              <span className="metric-label">Total Decisions</span>
            </div>
            <div className="impact-metric">
              <span className="metric-value">{summary.averageScore.toFixed(0)}%</span>
              <span className="metric-label">Avg Score</span>
            </div>
          </div>
        </div>

        <div className="impact-breakdown">
          <div className="impact-category positive">
            <CheckCircle size={16} />
            <span>{summary.positiveCount} Positive</span>
          </div>
          <div className="impact-category neutral">
            <Info size={16} />
            <span>{summary.neutralCount} Neutral</span>
          </div>
          <div className="impact-category negative">
            <AlertCircle size={16} />
            <span>{summary.negativeCount} Needs Improvement</span>
          </div>
        </div>
      </div>

      <div className="recent-impacts">
        <h4>Recent Decisions</h4>
        <div className="impact-list">
          {impacts.slice(-3).reverse().map((impact, index) => (
            <motion.div
              key={`${impact.choice}-${index}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`impact-item ${impact.impact}`}
            >
              <div className="impact-choice">{impact.choice}</div>
              <div className="impact-score">{impact.score}%</div>
              <div className="impact-category-badge">{impact.category}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PremiumFeaturesDashboard() {
  const [activeTab, setActiveTab] = useState<'voice' | 'gamification' | 'impact'>('gamification');

  return (
    <div className="premium-dashboard">
      <div className="premium-tabs">
        <button
          className={`premium-tab ${activeTab === 'voice' ? 'active' : ''}`}
          onClick={() => setActiveTab('voice')}
        >
          <Volume2 size={16} />
          Voice
        </button>
        <button
          className={`premium-tab ${activeTab === 'gamification' ? 'active' : ''}`}
          onClick={() => setActiveTab('gamification')}
        >
          <Trophy size={16} />
          Progress
        </button>
        <button
          className={`premium-tab ${activeTab === 'impact' ? 'active' : ''}`}
          onClick={() => setActiveTab('impact')}
        >
          <Target size={16} />
          Impact
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'voice' && <VoiceGuidancePanel />}
          {activeTab === 'gamification' && <GamificationPanel />}
          {activeTab === 'impact' && <DecisionImpactPanel impacts={[]} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
