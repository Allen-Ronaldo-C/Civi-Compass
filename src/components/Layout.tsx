import React from 'react';
import { useUser } from '../context/UserContext';
import { useT } from '../hooks/useT';
import { Moon, Sun, Languages, Type } from 'lucide-react';
import CircularProgress from './CircularProgress';

function cn(...inputs: Array<string | false | null | undefined>) {
  return inputs.filter(Boolean).join(' ');
}

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isHighContrast, toggleHighContrast, largeTextMode, toggleLargeTextMode, language, setLanguage, progress } = useUser();
  const { t } = useT();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value;
    setLanguage(newLang);
      };

  return (
    <div className={cn(
      "layout-root",
      isHighContrast && "layout-root--contrast",
      largeTextMode && "text-large-mode"
    )}>
      <header className={cn(
        "layout-header",
        isHighContrast && "layout-header--contrast"
      )}>
        <div className="brand-wrap">
          <div className="brand-badge">
            EG
          </div>
          <h1 className="brand-title">
            {t('app_title')}
          </h1>
        </div>

        <div className="layout-controls">
          <div className="progress-pill">
            <span className="progress-label">Progress</span>
            <CircularProgress progress={progress} size={36} strokeWidth={3} />
          </div>

          <div className="language-pill">
            <Languages size={18} className="icon-muted" />
            <select 
              value={language} 
              onChange={handleLanguageChange}
              className="language-select"
              aria-label={t('language')}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="ta">தமிழ்</option>
            </select>
          </div>

          <div className="toggle-group">
            <button 
              onClick={toggleLargeTextMode}
              className={cn(
                "icon-button",
                largeTextMode && "icon-button--active"
              )}
              aria-label="Toggle large text mode"
              title="Large Text"
            >
              <Type size={20} />
            </button>
            <button 
              onClick={toggleHighContrast}
              className="icon-button"
              aria-label={t('high_contrast')}
              title="High Contrast"
            >
              {isHighContrast ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>

      <main className="layout-main">
        {children}
      </main>

      <footer className={cn(
        "layout-footer",
        isHighContrast && "layout-footer--contrast"
      )}>
        <p>&copy; 2026 Election Guardian AI. Built for accessibility and transparency.</p>
      </footer>
    </div>
  );
};

export default Layout;
export { cn };
