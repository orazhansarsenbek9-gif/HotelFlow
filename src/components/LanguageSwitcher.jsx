import { Globe2 } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { languages } from '../i18n/translations.js'

export default function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage()
  return (
    <div className="language-switcher">
      <Globe2 size={18} aria-hidden="true" />
      <select aria-label={t('app.language')} value={language} onChange={event => setLanguage(event.target.value)}>
        {languages.map(item => <option key={item.code} value={item.code} lang={item.code}>{item.label}</option>)}
      </select>
    </div>
  )
}
