import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale } from 'lucide-react';

interface AIExplanationPanelProps {
  explanation: string;
  isOpen: boolean;
  onClose: () => void;
}

const AIExplanationPanel: React.FC<AIExplanationPanelProps> = ({ explanation, isOpen, onClose }) => {

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="explain-overlay"
          />
          <motion.div
            initial={{ opacity: 0, x: 100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="explain-panel"
          >
            <div className="explain-header">
              <div className="explain-icon">
                <Scale size={24} />
              </div>
              <h3 className="explain-title">Legal Context</h3>
            </div>
            <div className="explain-body">
              {explanation}
            </div>
            <button 
              onClick={onClose}
              className="btn btn-secondary explain-close"
            >
              Close Panel
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AIExplanationPanel;
