import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { useLanguage } from '../i18n/LanguageContext.jsx'

export default function ThemeSwitcher() {
  const { t } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const dark = theme === 'dark'
  const label = t(dark ? 'theme.light' : 'theme.dark')
  return <button type="button" className="theme-switcher" aria-label={label} title={label} aria-pressed={dark} onClick={toggleTheme}>
    {dark ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
  </button>
}
