export interface TourStep {
  id: number;
  targetSelector: string;
  title: string;
  description: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto';
  route?: string; // Optional: only show on this route
}

export const tourSteps: TourStep[] = [
  // HOME PAGE STEPS (1-6)
  {
    id: 0,
    targetSelector: '.layout-header',
    title: "Welcome to Vote Simulator AI! 🗳️",
    description: "This platform helps you understand and practice the voting process through AI-powered simulations. Let us show you around in 60 seconds!",
    placement: 'bottom',
    route: '/'
  },
  {
    id: 1,
    targetSelector: '.language-switcher',
    title: "Switch Languages Instantly",
    description: "The entire app works in English, Hindi, and Tamil. Click any language button and every text on the page translates immediately — no reload needed!",
    placement: 'bottom',
    route: '/'
  },
  {
    id: 2,
    targetSelector: '.scenario-grid',
    title: "Choose Your Voting Scenario",
    description: "Pick a real-world voting challenge: first-time voter, lost ID, name not on list, recently moved, or voting remotely. Each scenario has multiple decision steps.",
    placement: 'top',
    route: '/'
  },
  {
    id: 3,
    targetSelector: '.daily-quiz-card',
    title: "Daily Civic Quiz",
    description: "One new question every day about Indian election laws and voting rights. Build your streak and become a civic expert!",
    placement: 'top',
    route: '/'
  },
  {
    id: 4,
    targetSelector: '.fraud-detector-card',
    title: "Fraud Detector Mini-Game",
    description: "Test your knowledge by identifying legitimate vs fraudulent voting scenarios. Fun, fast, and educational!",
    placement: 'top',
    route: '/'
  },
  {
    id: 5,
    targetSelector: '.layout-controls',
    title: "Explore the Full App",
    description: "Use the navigation to visit your Dashboard, Badge Collection, Leaderboard, Constituency Finder, and more. Everything is connected to your progress!",
    placement: 'bottom',
    route: '/'
  },

  // SIMULATION PAGE STEPS (6-11)
  {
    id: 6,
    targetSelector: '.scenario-topbar',
    title: "Your Active Scenario",
    description: "This shows which voting scenario you are currently simulating. The AI tailors the story specifically to your situation.",
    placement: 'bottom',
    route: '/simulation'
  },
  {
    id: 7,
    targetSelector: '.progress-track',
    title: "Your Journey Progress",
    description: "Each dot represents one decision step. You have 5 steps to complete. Watch the bar fill as you advance through the simulation.",
    placement: 'bottom',
    route: '/simulation'
  },
  {
    id: 8,
    targetSelector: '.story-box',
    title: "Read Your Situation",
    description: "The AI generates a realistic story based on your scenario. Read carefully — the context matters for making the right decision!",
    placement: 'top',
    route: '/simulation'
  },
  {
    id: 9,
    targetSelector: '.choices-list',
    title: "Make Your Decision",
    description: "Choose how you would respond in this real-world situation. There is a correct choice, a risky choice, and an incorrect choice — but you will not know which until after!",
    placement: 'top',
    route: '/simulation'
  },
  {
    id: 10,
    targetSelector: '.sim-sidebar',
    title: "AI Legal Counsel",
    description: "After each decision, the AI explains the legal and civic reasoning behind why your choice was correct, risky, or wrong. Learn the laws as you play!",
    placement: 'left',
    route: '/simulation'
  },

  // DASHBOARD STEPS (11-14)
  {
    id: 11,
    targetSelector: '.score-trend-chart',
    title: "Track Your Improvement",
    description: "This chart shows your readiness score across all simulations. Watch your civic knowledge grow over time!",
    placement: 'bottom',
    route: '/dashboard'
  },
  {
    id: 12,
    targetSelector: '.scenario-performance',
    title: "Find Your Weak Spots",
    description: "See exactly which scenarios you perform best and worst in. Red bars highlight areas needing more practice.",
    placement: 'top',
    route: '/dashboard'
  },
  {
    id: 13,
    targetSelector: '.ai-improvement-tips',
    title: "Personalised AI Guidance",
    description: "The AI analyses your decision patterns and gives you specific tips to improve. Click Regenerate for fresh advice!",
    placement: 'top',
    route: '/dashboard'
  }
];

// Helper function to get current step based on route
export const getCurrentStep = (currentStep: number, currentRoute: string): TourStep | null => {
  // Find the first step that matches the current route
  let startIndex = 0;
  for (let i = 0; i < tourSteps.length; i++) {
    if (!tourSteps[i].route || tourSteps[i].route === currentRoute) {
      startIndex = i;
      break;
    }
  }

  // Get the actual step
  const stepIndex = startIndex + currentStep;
  if (stepIndex >= tourSteps.length) return null;

  const step = tourSteps[stepIndex];
  
  // Skip steps that don't match current route
  if (step.route && step.route !== currentRoute) {
    return null;
  }

  return step;
};

// Helper function to get total steps for current route
export const getTotalStepsForRoute = (currentRoute: string): number => {
  let count = 0;
  for (const step of tourSteps) {
    if (!step.route || step.route === currentRoute) {
      count++;
    }
  }
  return count;
};
