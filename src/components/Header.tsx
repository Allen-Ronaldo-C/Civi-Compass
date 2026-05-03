import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Trophy } from "lucide-react";
import { LanguageSwitcher } from "../context/LanguageContext";
import { useProgress } from "../context/ProgressContext";
import { StreakCounter } from "./StreakCounter";
import { useT } from "../hooks/useT";

export const Header: React.FC = () => {
  const { t } = useT();
  const { getOverallProgress } = useProgress();
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("vote.ai.theme");
    return saved === "dark" ? true : false;
  });

  useEffect(() => {
    document.body.classList.toggle("dark-theme", darkMode);
    localStorage.setItem("vote.ai.theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  return (
    <header className="layout-header">
      <div className="brand-wrap">
        <div className="brand-badge">VS</div>
        <div>
          <h1 className="brand-title">
            <Link to="/">{t("header_title")}</Link>
          </h1>
          <p className="map-note">{t("header_subtitle")}</p>
        </div>
      </div>

      <div className="layout-controls">
        <div className="progress-pill">
          <span className="progress-label">{t("header_streak")}</span>
          <strong>{getOverallProgress()}%</strong>
        </div>
        <StreakCounter size="small" />
        <Link to="/constituency" className="constituency-nav-btn">
          <MapPin size={16} />
          {t("nav_constituency")}
        </Link>
        <Link to="/badges" className="badges-nav-btn">
          <Trophy size={16} />
          {t("nav_badges")}
        </Link>
        <LanguageSwitcher />
        <button
          className="icon-button"
          onClick={() => setDarkMode((v) => !v)}
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? "☀" : "🌙"}
        </button>
      </div>
    </header>
  );
};
