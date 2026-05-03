import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { HomePage } from "./pages/HomePage";
import { SimulationPage } from "./pages/SimulationPage";
import { ConstituencyPage } from "./pages/ConstituencyPage";
import { BadgesPage } from "./pages/BadgesPage";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { LanguageProvider } from "./context/LanguageContext";
import { TranslationProvider } from "./context/TranslationContext";
import { ProgressProvider } from "./context/ProgressContext";
import { BadgeProvider } from "./context/BadgeContext";
import { WalkthroughProvider } from "./components/Walkthrough/WalkthroughProvider";
import { WalkthroughOverlay } from "./components/Walkthrough/WalkthroughOverlay";
import { TourFAB } from "./components/Walkthrough/TourFAB";

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <TranslationProvider>
          <ProgressProvider>
            <BadgeProvider>
              <WalkthroughProvider>
                <BrowserRouter>
                  <div className="layout-root">
                    <Header />
                    <main className="layout-main">
                      <ErrorBoundary>
                        <Routes>
                          <Route path="/" element={<HomePage />} />
                          <Route path="/simulation/:simulationType" element={<SimulationPage />} />
                          <Route path="/constituency" element={<ConstituencyPage />} />
                          <Route path="/badges" element={<BadgesPage />} />
                          <Route path="/results" element={<Navigate to="/" replace />} />
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                      </ErrorBoundary>
                    </main>
                    <footer className="layout-footer">© 2026 Vote Simulator AI</footer>
                  </div>
                  <WalkthroughOverlay />
                  <TourFAB />
                </BrowserRouter>
              </WalkthroughProvider>
            </BadgeProvider>
          </ProgressProvider>
        </TranslationProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
