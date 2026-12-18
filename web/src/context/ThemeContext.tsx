import React, { createContext, useContext, useEffect, useState } from 'react'

type Theme = 'light' | 'sepia' | 'dark'

interface ThemeContextType {
  theme: Theme
  toggleTheme: () => void
  lastEffectName: string
}

const EFFECT_NAMES = ['Radial Iris', 'Editorial Crossfade', 'Top Curtain', 'Horizon Sweep', 'Soft Dissolve']
const THEME_CYCLE: Theme[] = ['light', 'sepia', 'dark']

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('dau_theme')
    if (saved === 'light' || saved === 'sepia' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [fxIndex, setFxIndex] = useState(0)
  const [activeFx, setActiveFx] = useState<number | null>(null)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('dark', 'sepia')
    if (theme === 'dark') root.classList.add('dark')
    if (theme === 'sepia') root.classList.add('sepia')
    localStorage.setItem('dau_theme', theme)
  }, [theme])

  const toggleTheme = () => {
    const nextFx = fxIndex % EFFECT_NAMES.length
    setActiveFx(nextFx)
    setFxIndex((i) => i + 1)
    setTheme((prev) => THEME_CYCLE[(THEME_CYCLE.indexOf(prev) + 1) % THEME_CYCLE.length])
    window.setTimeout(() => setActiveFx(null), 600)
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        lastEffectName: EFFECT_NAMES[(fxIndex - 1 + EFFECT_NAMES.length) % EFFECT_NAMES.length],
      }}
    >
      {children}
      {activeFx !== null && (
        <div
          aria-hidden="true"
          className={`theme-transition-overlay theme-fx-${activeFx}`}
          style={{
            background: theme === 'dark' ? '#283779' : theme === 'sepia' ? '#826ca0' : '#6760d0',
          }}
        />
      )}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
