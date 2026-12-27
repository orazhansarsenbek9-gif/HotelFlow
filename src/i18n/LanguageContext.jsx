import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { languages, translate } from './translations.js'

export const LANGUAGE_STORAGE_KEY = 'hotelflow.language'
const LanguageContext = createContext(null)

function isSupported(code) {
  return languages.some(language => language.code === code)
}

function getInitialLanguage() {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isSupported(saved)) return saved
  } catch {
    // The app still works if storage access is disabled.
  }
  return 'kk'
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getInitialLanguage)
  const setLanguage = useCallback(code => {
    if (isSupported(code)) setLanguageState(code)
  }, [])
  const t = useCallback((key, values) => translate(language, key, values), [language])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t('app.title')
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('app.description'))
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language) } catch { /* storage is optional */ }
  }, [language, t])

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage requires LanguageProvider')
  return context
}
