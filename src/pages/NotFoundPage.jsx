import { useLanguage } from '../i18n/LanguageContext.jsx'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  const { t } = useLanguage()
  return <section className="plain-page"><p className="eyebrow">404</p><h1>{t('notFound.title')}</h1><p>{t('notFound.description')}</p><Link className="primary-link" to="/">{t('common.backHome')}</Link></section>
}
