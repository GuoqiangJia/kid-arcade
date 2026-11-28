import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/app.css'
import '../styles/site.css'
import HanziGame from '../games/hanzi/Game'
import { SettingsProvider } from '../lib/settings'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <div className="app">
        <HanziGame onExit={() => (window.location.href = import.meta.env.BASE_URL)} />
      </div>
    </SettingsProvider>
  </StrictMode>,
)