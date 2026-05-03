export type ImpactType = "positive" | "neutral" | "caution";

export interface SimulationChoice {
  text: string;
  nextStepId: string | null;
  impact: ImpactType;
}

export interface SimulationStep {
  id: string;
  title: string;
  content: string;
  choices: SimulationChoice[];
  helpfulTip: string;
}

export interface SimulationData {
  id: string;
  titleKey: string;
  descriptionKey: string;
  steps: SimulationStep[];
}

export const simulations: Record<string, SimulationData> = {
  firstTimeVoter: {
    id: "firstTimeVoter",
    titleKey: "simulations.firstTime.title",
    descriptionKey: "simulations.firstTime.description",
    steps: [
      {
        id: "registration",
        title: "Registration Check",
        content: "Election week is near. First, confirm your registration is active in your constituency.",
        helpfulTip: "Use your official voter portal to verify status before election day.",
        choices: [
          { text: "Check registration online", nextStepId: "research", impact: "positive" },
          { text: "Wait until election day", nextStepId: "research", impact: "caution" },
        ],
      },
      {
        id: "research",
        title: "Candidate Research",
        content: "You have time to review candidate profiles and issue positions.",
        helpfulTip: "Compare multiple sources and prioritize official candidate disclosures.",
        choices: [
          { text: "Read official candidate manifestos", nextStepId: "idCheck", impact: "positive" },
          { text: "Rely only on social media posts", nextStepId: "idCheck", impact: "caution" },
        ],
      },
      {
        id: "idCheck",
        title: "Identity Preparation",
        content: "Now verify you have acceptable voter identification and required documents.",
        helpfulTip: "Keep a backup acceptable ID in case your primary ID is unavailable.",
        choices: [
          { text: "Prepare accepted ID + backup", nextStepId: "ballotPrep", impact: "positive" },
          { text: "Carry unclear/expired document", nextStepId: "ballotPrep", impact: "caution" },
        ],
      },
      {
        id: "ballotPrep",
        title: "Ballot Familiarization",
        content: "At the polling station, you review the ballot and instructions carefully.",
        helpfulTip: "Ask polling officials for process clarification before marking the ballot.",
        choices: [
          { text: "Read instructions before marking", nextStepId: "voteCast", impact: "positive" },
          { text: "Mark quickly without reading", nextStepId: "voteCast", impact: "caution" },
        ],
      },
      {
        id: "voteCast",
        title: "Casting Vote",
        content: "You are at the booth and ready to cast your vote.",
        helpfulTip: "Verify selections once before final submission.",
        choices: [
          { text: "Double-check before submit", nextStepId: "confirmation", impact: "positive" },
          { text: "Submit immediately", nextStepId: "confirmation", impact: "neutral" },
        ],
      },
      {
        id: "confirmation",
        title: "Vote Confirmation",
        content: "Your voting process is complete. You review any confirmation guidance provided.",
        helpfulTip: "Keep voting day notes for future elections and help others prepare.",
        choices: [
          { text: "Finish simulation", nextStepId: null, impact: "positive" },
          { text: "Restart scenario", nextStepId: "registration", impact: "neutral" },
        ],
      },
    ],
  },
  lostVoterID: {
    id: "lostVoterID",
    titleKey: "simulations.lostId.title",
    descriptionKey: "simulations.lostId.description",
    steps: [
      {
        id: "discoverLoss",
        title: "ID Missing",
        content: "On election morning, you realize your voter ID card is missing.",
        helpfulTip: "Do not panic. Many regions allow alternate government identification.",
        choices: [
          { text: "Check alternate accepted IDs list", nextStepId: "altId", impact: "positive" },
          { text: "Assume voting is impossible", nextStepId: "altId", impact: "caution" },
        ],
      },
      {
        id: "altId",
        title: "Alternative ID Path",
        content: "You identify acceptable alternatives such as passport or government-issued card.",
        helpfulTip: "Bring original documents where possible and confirm with official guidance.",
        choices: [
          { text: "Carry approved alternate ID", nextStepId: "pollingDesk", impact: "positive" },
          { text: "Carry unrelated card", nextStepId: "pollingDesk", impact: "caution" },
        ],
      },
      {
        id: "pollingDesk",
        title: "Polling Desk Verification",
        content: "Polling officials verify your registration and identity at the help desk.",
        helpfulTip: "Ask politely for escalation if your case needs supervisor verification.",
        choices: [
          { text: "Request verification support", nextStepId: "provisionalBallot", impact: "positive" },
          { text: "Leave immediately", nextStepId: "provisionalBallot", impact: "caution" },
        ],
      },
      {
        id: "provisionalBallot",
        title: "Provisional Ballot",
        content: "If identity cannot be fully verified, you may be offered a provisional ballot process.",
        helpfulTip: "Keep reference number and follow-up timeline for ballot validation.",
        choices: [
          { text: "Complete provisional ballot process", nextStepId: "resolution", impact: "positive" },
          { text: "Skip documentation", nextStepId: "resolution", impact: "caution" },
        ],
      },
      {
        id: "resolution",
        title: "Resolution",
        content: "You complete the process and receive next steps for ballot confirmation.",
        helpfulTip: "Report lost ID and apply replacement for future elections.",
        choices: [
          { text: "Finish simulation", nextStepId: null, impact: "positive" },
          { text: "Restart scenario", nextStepId: "discoverLoss", impact: "neutral" },
        ],
      },
    ],
  },
  recentlyMoved: {
    id: "recentlyMoved",
    titleKey: "simulations.moved.title",
    descriptionKey: "simulations.moved.description",
    steps: [
      {
        id: "addressUpdate",
        title: "Address Update",
        content: "You moved recently and need to ensure your voter record reflects your new address.",
        helpfulTip: "Update early to avoid polling station mismatch close to election date.",
        choices: [
          { text: "Submit official address update", nextStepId: "docPrep", impact: "positive" },
          { text: "Delay update until last minute", nextStepId: "docPrep", impact: "caution" },
        ],
      },
      {
        id: "docPrep",
        title: "Document Preparation",
        content: "You gather residency proof, identity proof, and transfer request forms.",
        helpfulTip: "Keep digital and physical copies for faster correction support.",
        choices: [
          { text: "Prepare complete documentation", nextStepId: "constituencyCheck", impact: "positive" },
          { text: "Submit partial documents", nextStepId: "constituencyCheck", impact: "caution" },
        ],
      },
      {
        id: "constituencyCheck",
        title: "Constituency Confirmation",
        content: "Your new constituency and polling station details are reviewed.",
        helpfulTip: "Confirm assigned booth details before election day travel planning.",
        choices: [
          { text: "Verify booth assignment", nextStepId: "electionDay", impact: "positive" },
          { text: "Assume old booth is valid", nextStepId: "electionDay", impact: "caution" },
        ],
      },
      {
        id: "electionDay",
        title: "Election Day",
        content: "You arrive at the correct booth with updated records and identification.",
        helpfulTip: "Arrive early to handle any final verification delays.",
        choices: [
          { text: "Vote with updated records", nextStepId: "completion", impact: "positive" },
          { text: "Proceed without verification", nextStepId: "completion", impact: "neutral" },
        ],
      },
      {
        id: "completion",
        title: "Completion",
        content: "Your constituency transfer journey is completed and your voting path is clear.",
        helpfulTip: "Keep records of update acknowledgment for future references.",
        choices: [
          { text: "Finish simulation", nextStepId: null, impact: "positive" },
          { text: "Restart scenario", nextStepId: "addressUpdate", impact: "neutral" },
        ],
      },
    ],
  },
};
