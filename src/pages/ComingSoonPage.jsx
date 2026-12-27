import { useLanguage } from '../i18n/LanguageContext.jsx'
import { Link } from 'react-router-dom'

export default function ComingSoonPage({ titleKey, descriptionKey }) {
  const { t } = useLanguage()
  return <section className="plain-page"><h1>{t(titleKey)}</h1><p>{t(descriptionKey)}</p><Link className="primary-link" to="/">{t('common.backHome')}</Link></section>
}
