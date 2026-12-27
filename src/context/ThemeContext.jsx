import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react'

export const THEME_STORAGE_KEY = 'hotelflow.theme'
const ThemeContext = createContext(null)
const validTheme = value => value === 'light' || value === 'dark'

function initialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return validTheme(saved) ? saved : 'light'
  } catch { return 'light' }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(initialTheme)
  const setTheme = useCallback(value => { if (validTheme(value)) setThemeState(value) }, [])
  const toggleTheme = useCallback(() => setThemeState(old => old === 'light' ? 'dark' : 'light'), [])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem(THEME_STORAGE_KEY, theme) } catch { /* storage may be disabled */ }
  }, [theme])
  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme requires ThemeProvider')
  return context
}
