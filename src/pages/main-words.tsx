import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/app.css'
import '../styles/site.css'
import WordsGame from '../games/words/Game'
import { SettingsProvider } from '../lib/settings'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <div className="app">
        <WordsGame onExit={() => (window.location.href = import.meta.env.BASE_URL)} />
      </div>
    </SettingsProvider>
  </StrictMode>,
)