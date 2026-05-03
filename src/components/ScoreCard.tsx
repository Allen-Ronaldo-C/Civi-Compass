import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, Share2, Copy, X, Trophy, Target, Clock } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useBadges } from '../context/BadgeContext';

interface ScoreCardProps {
  score: number;
  scenarioName: string;
  decisions: Array<{
    choice: string;
    isCorrect: boolean;
    feedback?: string;
  }>;
  duration: number;
  badgesEarned?: string[];
  onShare?: () => void;
  onClose?: () => void;
}

export const ScoreCard: React.FC<ScoreCardProps> = ({
  score,
  scenarioName,
  decisions,
  duration,
  badgesEarned = [],
  onClose
}) => {
  const { badges } = useBadges();
  const [isGenerating, setIsGenerating] = useState(false);
  const [shareMode, setShareMode] = useState<'whatsapp' | 'twitter' | 'link' | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreGrade = () => {
    if (score >= 90) return { grade: 'A+', color: '#10b981', message: 'Excellent!' };
    if (score >= 80) return { grade: 'A', color: '#22c55e', message: 'Great Job!' };
    if (score >= 70) return { grade: 'B', color: '#eab308', message: 'Good Work!' };
    if (score >= 60) return { grade: 'C', color: '#f97316', message: 'Keep Practicing!' };
    return { grade: 'D', color: '#ef4444', message: 'Try Again!' };
  };

  const scoreGrade = getScoreGrade();

  const downloadImage = async () => {
    if (!cardRef.current) return;

    setIsGenerating(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true
      });

      const link = document.createElement('a');
      link.download = `vote-simulator-score-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to generate image:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const shareToWhatsApp = () => {
    const message = `I scored ${score}/100 on Vote Simulator AI in the "${scenarioName}" scenario! 🗳️ Can you beat my score? Try it at: https://votesimulatorai.com`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const shareToTwitter = () => {
    const message = `I scored ${score}/100 on Vote Simulator AI! 🗳️ Practiced "${scenarioName}" scenario. Test your voting readiness at #VoteSimulatorAI`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}&url=https://votesimulatorai.com`;
    window.open(url, '_blank');
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/simulation/${scenarioName.toLowerCase().replace(/\s+/g, '-')}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareMode('link');
      setTimeout(() => setShareMode(null), 2000);
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const earnedBadges = badges.filter(b => badgesEarned.includes(b.id));

  return (
    <div className="score-card-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="score-card-modal"
      >
        <div className="score-card-header">
          <h2 className="score-card-title">Share Your Score</h2>
          <button
            onClick={onClose}
            className="score-card-close"
            aria-label="Close score card"
          >
            <X size={24} />
          </button>
        </div>

        <div className="score-card-content">
          {/* Hidden card for image generation */}
          <div
            ref={cardRef}
            className="score-card-printable"
            style={{
              background: `linear-gradient(135deg, #6366f1, #8b5cf6)`,
              position: 'absolute',
              left: '-9999px',
              top: '-9999px',
              width: '1080px',
              height: '1080px',
              padding: '60px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              color: 'white',
              fontFamily: 'system-ui, -apple-system, sans-serif'
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '20px' }}>
                Vote Simulator AI
              </div>
              <div style={{ fontSize: '24px', opacity: 0.9, marginBottom: '40px' }}>
                Test your voting readiness
              </div>
            </div>

            {/* Score */}
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: '120px',
                  fontWeight: 'bold',
                  lineHeight: 1,
                  marginBottom: '20px',
                  textShadow: '0 4px 20px rgba(0,0,0,0.3)'
                }}
              >
                {score}
              </div>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>
                out of 100
              </div>
              <div
                style={{
                  fontSize: '28px',
                  fontWeight: 'bold',
                  color: scoreGrade.color,
                  marginBottom: '30px'
                }}
              >
                {scoreGrade.grade} - {scoreGrade.message}
              </div>
            </div>

            {/* Details */}
            <div style={{ fontSize: '20px', lineHeight: 1.6 }}>
              <div style={{ marginBottom: '20px' }}>
                <strong>Scenario:</strong> {scenarioName}
              </div>
              <div style={{ marginBottom: '20px' }}>
                <strong>Time:</strong> {formatDuration(duration)}
              </div>
              <div style={{ marginBottom: '20px' }}>
                <strong>Decisions:</strong> {decisions.length} choices made
              </div>
              {earnedBadges.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <strong>Badges Earned:</strong> {earnedBadges.map(b => b.icon).join(' ')}
                </div>
              )}
            </div>

            {/* Footer */}
            <div style={{ textAlign: 'center', fontSize: '16px', opacity: 0.8 }}>
              <div style={{ marginBottom: '10px' }}>
                Test your voting readiness at
              </div>
              <div style={{ fontWeight: 'bold' }}>
                VoteSimulatorAI.com
              </div>
            </div>
          </div>

          {/* Preview card */}
          <div className="score-card-preview">
            <div className="score-card-preview-header">
              <div className="score-card-preview-logo">
                <Trophy size={32} />
                <span>Vote Simulator AI</span>
              </div>
              <div className="score-card-preview-subtitle">
                Test your voting readiness
              </div>
            </div>

            <div className="score-card-preview-score">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className="score-number"
                style={{ color: scoreGrade.color }}
              >
                {score}
              </motion.div>
              <div className="score-out-of">out of 100</div>
              <div className="score-grade" style={{ color: scoreGrade.color }}>
                {scoreGrade.grade} - {scoreGrade.message}
              </div>
            </div>

            <div className="score-card-preview-details">
              <div className="score-detail-item">
                <Target size={16} />
                <span>{scenarioName}</span>
              </div>
              <div className="score-detail-item">
                <Clock size={16} />
                <span>{formatDuration(duration)}</span>
              </div>
              <div className="score-detail-item">
                <Trophy size={16} />
                <span>{decisions.length} decisions</span>
              </div>
              {earnedBadges.length > 0 && (
                <div className="score-badges">
                  {earnedBadges.map(badge => (
                    <span key={badge.id} className="score-badge-icon">
                      {badge.icon}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="score-card-preview-footer">
              Test your voting readiness at VoteSimulatorAI.com
            </div>
          </div>

          {/* Share buttons */}
          <div className="score-card-actions">
            <motion.button
              onClick={downloadImage}
              disabled={isGenerating}
              className="score-action-btn primary"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Download size={20} />
              {isGenerating ? 'Generating...' : 'Download Image'}
            </motion.button>

            <motion.button
              onClick={shareToWhatsApp}
              className="score-action-btn whatsapp"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Share2 size={20} />
              Share to WhatsApp
            </motion.button>

            <motion.button
              onClick={shareToTwitter}
              className="score-action-btn twitter"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Share2 size={20} />
              Share to Twitter
            </motion.button>

            <motion.button
              onClick={copyLink}
              className="score-action-btn secondary"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Copy size={20} />
              {shareMode === 'link' ? 'Copied!' : 'Copy Link'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
