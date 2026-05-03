import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { simulations } from "../simulations";
import { useProgress } from "../context/ProgressContext";
import { useT } from "../hooks/useT";

const orderedIds = ["firstTimeVoter", "lostVoterID", "recentlyMoved"] as const;

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useT();
  const { getScenarioProgress } = useProgress();

  return (
    <section className="scenario-selector">
      <div className="scenario-hero">
        <h1 className="scenario-hero-title">{t("home_hero_title")}</h1>
        <p className="scenario-hero-copy">{t("home_hero_subtitle")}</p>
      </div>
      <div className="scenario-grid">
        {orderedIds.map((id, idx) => {
          const sim = simulations[id];
          const pct = getScenarioProgress(sim.id);
          return (
            <motion.article
              key={sim.id}
              className="scenario-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
            >
              <h3 className="scenario-card-title">
                {sim.id === 'firstTimeVoter' ? t('scenario_first_title') :
                 sim.id === 'lostVoterID' ? t('scenario_lost_title') :
                 t('scenario_moved_title')}
              </h3>
              <p className="scenario-card-copy">
                {sim.id === 'firstTimeVoter' ? t('scenario_first_desc') :
                 sim.id === 'lostVoterID' ? t('scenario_lost_desc') :
                 t('scenario_moved_desc')}
              </p>
              <p className="map-note">{t("home_stat_scenarios")}: {pct}%</p>
              <button className="btn btn-primary" onClick={() => navigate(`/simulation/${sim.id}`)}>
                {t("home_start_btn")}
              </button>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};
