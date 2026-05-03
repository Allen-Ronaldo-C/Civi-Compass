import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/animations.css'
import './styles/constituency.css'
import './styles/badges.css'
import './styles/badges-page.css'
import './styles/score-card.css'
import './styles/legal-advisor.css'
import './styles/walkthrough.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
