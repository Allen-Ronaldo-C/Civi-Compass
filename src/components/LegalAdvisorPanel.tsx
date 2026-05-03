import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, ExternalLink, User, AlertTriangle } from 'lucide-react';
import { runWithResilience } from '../services/aiClient';

interface LegalAdvice {
  explanation: string;
  lawReference: string;
  lawSection: string;
  lawUrl: string;
  severity: 'incorrect' | 'risky';
}

interface LegalAdvisorPanelProps {
  isOpen: boolean;
  decision: string;
  feedbackType: 'incorrect' | 'risky';
  onClose: () => void;
}

export const LegalAdvisorPanel: React.FC<LegalAdvisorPanelProps> = ({
  isOpen,
  decision,
  feedbackType,
  onClose
}) => {
    const [advice, setAdvice] = useState<LegalAdvice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen && decision) {
      fetchLegalAdvice();
    }
  }, [isOpen, decision]);

  const fetchLegalAdvice = async () => {
    setLoading(true);
    setError('');
    setAdvice(null);

    try {
      const prompt = `You are Adv. Meera Iyer, an Indian election law specialist. 
        The voter just made this decision: "${decision}". 
        Explain in 3 sentences why this is legally problematic, 
        citing the specific section of Indian election law that applies. 
        Be precise with law names and section numbers.
        
        Return the response in this JSON format:
        {
          "explanation": "Brief explanation of why this decision is problematic",
          "lawReference": "Name of the law (e.g., Representation of the People Act, 1951)",
          "lawSection": "Specific section number (e.g., Section 62)",
          "lawUrl": "URL to the official law page",
          "severity": "incorrect or risky"
        }`;

      const result = await runWithResilience(
        ['legal-advice', decision, feedbackType],
        async () => {
          // Use the Gemini API directly
          const { getGeminiResponse } = await import('../services/gemini');
          return getGeminiResponse(prompt);
        },
        { timeoutMs: 10000, retries: 2 }
      );
      
      if (!result.ok) {
        throw new Error('Failed to fetch legal advice');
      }
      
      const response = result.value;
      
      try {
        const parsed = JSON.parse(response);
        setAdvice({
          explanation: parsed.explanation || 'This decision may have legal implications.',
          lawReference: parsed.lawReference || 'Election Law',
          lawSection: parsed.lawSection || 'Unknown Section',
          lawUrl: parsed.lawUrl || 'https://legislative.gov.in/',
          severity: parsed.severity || feedbackType
        });
      } catch (parseError) {
        // Fallback if JSON parsing fails
        setAdvice({
          explanation: response || 'This decision may have legal implications under Indian election law.',
          lawReference: 'Representation of the People Act, 1951',
          lawSection: 'Various Sections',
          lawUrl: 'https://legislative.gov.in/acts/1951/43',
          severity: feedbackType
        });
      }
    } catch (err) {
      console.error('Failed to fetch legal advice:', err);
      setError('Unable to fetch legal advice at this time.');
      
      // Fallback advice
      setAdvice({
        explanation: `This decision may have legal implications under Indian election law. Please consult official election guidelines for more information.`,
        lawReference: 'Representation of the People Act, 1951',
        lawSection: 'Various Sections',
        lawUrl: 'https://legislative.gov.in/acts/1951/43',
        severity: feedbackType
      });
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = () => {
    return advice?.severity === 'incorrect' 
      ? 'var(--error)' 
      : 'var(--warning)';
  };

  const getSeverityIcon = () => {
    return advice?.severity === 'incorrect' 
      ? <AlertTriangle size={20} />
      : <AlertTriangle size={20} />;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="legal-advisor-overlay">
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="legal-advisor-panel"
          >
            <div className="legal-advisor-header">
              <div className="legal-advisor-avatar">
                <div className="avatar-image">
                  <User size={32} />
                </div>
                <div className="avatar-info">
                  <h3 className="advisor-name">Adv. Meera Iyer</h3>
                  <p className="advisor-title">Election Law Specialist</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="legal-advisor-close"
                aria-label="Close legal advisor"
              >
                <X size={20} />
              </button>
            </div>

            <div className="legal-advisor-content">
              {loading ? (
                <div className="legal-loading">
                  <div className="loading-spinner" />
                  <p>Analyzing legal implications...</p>
                </div>
              ) : error ? (
                <div className="legal-error">
                  <AlertTriangle size={20} />
                  <p>{error}</p>
                </div>
              ) : advice ? (
                <div className="legal-advice">
                  <div className="legal-severity" style={{ color: getSeverityColor() }}>
                    {getSeverityIcon()}
                    <span className="severity-text">
                      {advice.severity === 'incorrect' ? 'Legally Incorrect' : 'Legally Risky'}
                    </span>
                  </div>

                  <div className="legal-explanation">
                    <h4>Legal Analysis</h4>
                    <p>{advice.explanation}</p>
                  </div>

                  <div className="legal-reference">
                    <div className="reference-header">
                      <BookOpen size={20} />
                      <h4>Legal Reference</h4>
                    </div>
                    <div className="reference-content">
                      <div className="law-name">
                        <strong>{advice.lawReference}</strong>
                      </div>
                      <div className="law-section">
                        Section: {advice.lawSection}
                      </div>
                      <div className="law-example">
                        Example: Under {advice.lawSection} of RPA 1951, every person enrolled in the electoral roll has the right to vote and must follow proper voting procedures.
                      </div>
                    </div>
                  </div>

                  <div className="legal-actions">
                    <a
                      href={advice.lawUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="legal-action-btn primary"
                    >
                      <BookOpen size={16} />
                      Read Full Law
                      <ExternalLink size={14} />
                    </a>
                    <button
                      onClick={onClose}
                      className="legal-action-btn secondary"
                    >
                      I Understand
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="legal-advisor-footer">
              <p className="disclaimer">
                This is AI-generated legal information for educational purposes. 
                For actual legal advice, please consult a qualified legal professional.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// Hook to trigger legal advisor for decisions
export const useLegalAdvisor = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDecision, setCurrentDecision] = useState('');
  const [currentFeedbackType, setCurrentFeedbackType] = useState<'incorrect' | 'risky'>('incorrect');

  const showLegalAdvice = (decision: string, feedbackType: 'incorrect' | 'risky') => {
    setCurrentDecision(decision);
    setCurrentFeedbackType(feedbackType);
    setIsOpen(true);
  };

  const hideLegalAdvice = () => {
    setIsOpen(false);
    setCurrentDecision('');
    setCurrentFeedbackType('incorrect');
  };

  return {
    isOpen,
    currentDecision,
    currentFeedbackType,
    showLegalAdvice,
    hideLegalAdvice
  };
};
