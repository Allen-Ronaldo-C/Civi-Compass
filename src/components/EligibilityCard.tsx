import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { useT } from '../hooks/useT';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';
import CircularProgress from './CircularProgress';

const EligibilityCard: React.FC = () => {
  const { eligibilityStatus, readinessScore } = useUser();
  const { t } = useT();

  const getStatusIcon = () => {
    switch (eligibilityStatus) {
      case 'Eligible to Vote': return <ShieldCheck size={32} className="text-success" />;
      case 'Eligible but Action Required': return <ShieldAlert size={32} className="text-warning" />;
      case 'Not Eligible (Underage)': return <ShieldX size={32} className="text-error" />;
      default: return <ShieldAlert size={32} className="text-muted" />;
    }
  };

  const getStatusColor = () => {
    switch (eligibilityStatus) {
      case 'Eligible to Vote': return "text-success";
      case 'Eligible but Action Required': return "text-warning";
      case 'Not Eligible (Underage)': return "text-error";
      default: return "text-muted";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="eligibility-card"
    >
      <div className={`eligibility-glow ${
        eligibilityStatus === 'Eligible to Vote' ? 'eligibility-glow--success' :
        eligibilityStatus === 'Eligible but Action Required' ? 'eligibility-glow--warning' :
        'eligibility-glow--info'
      }`} />

      <div className="eligibility-content">
        <div className="eligibility-summary">
          <h3 className="eligibility-kicker">
            {t('eligibility_status')}
          </h3>
          
          <div className="eligibility-status-row">
            {getStatusIcon()}
            <AnimatePresence mode="wait">
              <motion.div 
                key={eligibilityStatus}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={`eligibility-status ${getStatusColor()}`}
              >
                {eligibilityStatus}
              </motion.div>
            </AnimatePresence>
          </div>
          
          <p className="eligibility-copy">
            {eligibilityStatus === 'Eligible to Vote' 
              ? "Great! You are all set for the upcoming elections." 
              : eligibilityStatus === 'Not Eligible (Underage)'
              ? "You must be 18 or older to vote."
              : "Follow the action plan below to ensure your voice is heard."}
          </p>
        </div>

        <div className="eligibility-readiness">
          <span className="eligibility-readiness-label">Readiness</span>
          <CircularProgress 
            progress={readinessScore} 
            size={70} 
            strokeWidth={6} 
            className={getStatusColor()}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default EligibilityCard;
