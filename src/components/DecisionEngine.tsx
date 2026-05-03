import React, { useMemo } from 'react';
import { useUser } from '../context/UserContext';
import { useT } from '../hooks/useT';
import { CheckCircle2, AlertCircle, FileText, Download } from 'lucide-react';
import { generateVotingPlanPDF } from '../utils/pdfGenerator';

const DecisionEngine: React.FC = () => {
  const { userData, eligibilityStatus, isHighContrast } = useUser();
  const { t } = useT();

  const actionPlan = useMemo(() => {
    const steps = [];
    
    // Step 1: Initial Registration
    if (userData.voterIdStatus === 'no') {
      steps.push({
        title: "Register for Voter ID",
        desc: "Visit the National Voter Service Portal to apply for a new voter ID card.",
        status: "pending"
      });
    } else if (userData.voterIdStatus === 'lost') {
      steps.push({
        title: "Apply for Duplicate ID",
        desc: "File an FIR for the lost ID and apply for a replacement at the local election office.",
        status: "pending"
      });
    } else {
      steps.push({
        title: "Registration Verified",
        desc: "Your registration status is confirmed.",
        status: "completed"
      });
    }

    // Step 2: Verification
    if (userData.age && parseInt(userData.age) >= 18) {
      steps.push({
        title: "Check Voter List",
        desc: `Ensure your name is present in the electoral roll for ${userData.location || 'your area'}.`,
        status: "action"
      });
    } else {
      steps.push({
        title: "Verification Pending",
        desc: "Complete the previous step first.",
        status: "locked"
      });
    }

    // Step 3: Polling Station
    steps.push({
      title: "Locate Polling Station",
      desc: "Find your assigned booth and plan your travel for election day.",
      status: "locked"
    });

    return steps;
  }, [userData]);

  const handleDownload = async () => {
    await generateVotingPlanPDF(userData, eligibilityStatus, actionPlan);
  };

  if (eligibilityStatus === 'Incomplete Data') return null;

  return (
    <div className={`decision-engine ${isHighContrast ? 'decision-engine--contrast' : ''}`}>
      <div className="decision-head">
        <div className="decision-title-wrap">
          <FileText className="decision-title-icon" />
          <h2 className="decision-title">{t('decision_engine')}</h2>
        </div>
        <button 
          onClick={handleDownload}
          className="btn btn-secondary"
        >
          <Download size={16} /> {t('download_plan')}
        </button>
      </div>

      <div className="decision-list">
        {actionPlan.map((step, idx) => (
          <div key={idx} className="decision-item">
            <div className={`decision-marker decision-marker--${step.status}`}>
              {step.status === 'completed' ? <CheckCircle2 size={14} /> : 
               step.status === 'action' ? <AlertCircle size={14} /> : 
               <span className="decision-index">{idx + 1}</span>}
            </div>
            
            <h4 className={`decision-item-title ${step.status === 'locked' ? 'decision-item-title--muted' : ''}`}>{step.title}</h4>
            <p className="decision-item-desc">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DecisionEngine;
