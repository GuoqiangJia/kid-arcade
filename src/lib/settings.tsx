import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { setSpeechEnabled } from './speech'
import { setSfxEnabled } from './sfx'
import { useLocalStorage } from './useLocalStorage'

interface Settings {
  soundOn: boolean
  toggleSound: () => void
}

const SettingsContext = createContext<Settings | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useLocalStorage('kidarcade.soundOn', true)

  // Keep the plain-module audio helpers in sync with the stored preference.
  useEffect(() => {
    setSpeechEnabled(soundOn)
    setSfxEnabled(soundOn)
  }, [soundOn])

  return (
    <SettingsContext.Provider
      value={{ soundOn, toggleSound: () => setSoundOn((v) => !v) }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): Settings {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
