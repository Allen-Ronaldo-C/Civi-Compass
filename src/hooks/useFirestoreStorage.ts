import { useEffect } from 'react';
import type { UserData, JourneyStep, SimulationState } from '../context/UserContext';

export const useFirestoreStorage = (
  userData: UserData, 
  eligibilityStatus: string,
  simulationJourney: JourneyStep[],
  currentSimulationState: SimulationState
) => {
  useEffect(() => {
    // Only save if we have some data
    if (!userData.age && !userData.location && simulationJourney.length === 0) return;

    const saveData = async () => {
      try {
        // Lazy-load firebase only when we actually persist.
        const [{ db }, { doc, setDoc, serverTimestamp }] = await Promise.all([
          import('../services/firebase'),
          import('firebase/firestore'),
        ]);

        let sessionId = localStorage.getItem('voter_session_id');
        if (!sessionId) {
          sessionId = 'session_' + Math.random().toString(36).substr(2, 9);
          localStorage.setItem('voter_session_id', sessionId);
        }

        await setDoc(doc(db, "user_sessions", sessionId), {
          ...userData,
          eligibilityStatus,
          simulationJourney,
          currentSimulationState,
          timestamp: serverTimestamp()
        }, { merge: true });
      } catch (e) {
        if (import.meta.env.DEV) {
          // eslint-disable-next-line no-console
          console.warn("Firestore persistence failed:", e);
        }
      }
    };

    // Debounce to avoid too many writes
    const timer = setTimeout(() => {
      saveData();
    }, 3000);

    return () => clearTimeout(timer);
  }, [userData, eligibilityStatus, simulationJourney, currentSimulationState]);
};
