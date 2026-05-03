import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { SimulationRunner } from "../components/SimulationRunner";
import { simulations } from "../simulations";
import { useT } from "../hooks/useT";

export const SimulationPage: React.FC = () => {
  const { simulationType } = useParams();
  const navigate = useNavigate();
  const { t } = useT();
  const [done, setDone] = useState(false);

  const simulation = useMemo(() => {
    if (!simulationType) return null;
    if (!(simulationType in simulations)) return null;
    return simulations[simulationType as keyof typeof simulations];
  }, [simulationType]);

  if (!simulation) {
    return (
      <section className="scenario-selector">
        <div className="scenario-expanded">
          <p>{t("nav.connectionIssue")}</p>
          <button className="btn btn-secondary" onClick={() => navigate("/")}>
            {t("nav.backToHome")}
          </button>
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <section className="scenario-selector">
        <div className="sim-complete">
          <h2 className="sim-complete-title">{t("runner.simulationComplete")}</h2>
          <p className="sim-complete-copy">{t("runner.successMessage")}</p>
          <button className="btn btn-primary" onClick={() => navigate("/")}>
            {t("nav.backToHome")}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="scenario-selector">
      <div className="scenario-expanded">
        <div className="scenario-expanded-head">
          <div className="scenario-expanded-copy">
            <h2 className="scenario-expanded-title">{t(simulation.titleKey)}</h2>
            <p className="scenario-expanded-subtitle">{t(simulation.descriptionKey)}</p>
          </div>
        </div>
        <div className="scenario-expanded-body">
          <SimulationRunner simulation={simulation} onDone={() => setDone(true)} />
        </div>
      </div>
    </section>
  );
};
