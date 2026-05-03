import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { useWalkthrough } from './WalkthroughProvider';
import { useT } from '../../hooks/useT';

export const TourFAB: React.FC = () => {
  const { isActive, startTour } = useWalkthrough();
  const { t } = useT();

  if (isActive) return null;

  return (
    <motion.button
      className="tour-fab"
      onClick={startTour}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        delay: 2,
        type: "spring",
        stiffness: 200,
        damping: 20
      }}
      title={t("tour_skip") || "Take a guided tour"}
    >
      <HelpCircle size={24} />
      <span className="fab-tooltip">Take a Tour</span>
      
      {/* Pulse animation */}
      <motion.div
        className="fab-pulse"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.7, 0, 0.7]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 8
        }}
      />
    </motion.button>
  );
};
