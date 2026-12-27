import { AlertCircle, LoaderCircle, RefreshCw, SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

export default function CatalogFeedback({ status, retry, empty = false }) {
  const { t } = useLanguage()
  if (status === 'loading') return (
    <div className="catalog-feedback" role="status" aria-live="polite">
      <LoaderCircle className="loading-spinner" size={32} aria-hidden="true" />
      <h2>{t('catalog.loading')}</h2>
    </div>
  )
  if (status === 'error') return (
    <div className="catalog-feedback">
      <AlertCircle size={32} aria-hidden="true" />
      <div role="alert"><h2>{t('catalog.error')}</h2><p>{t('catalog.errorDescription')}</p></div>
      <button className="primary-link" type="button" onClick={retry}><RefreshCw size={18} aria-hidden="true" />{t('catalog.retry')}</button>
    </div>
  )
  if (empty) return (
    <div className="catalog-feedback" role="status">
      <SearchX size={32} aria-hidden="true" />
      <h2>{t('catalog.empty')}</h2>
      <Link className="primary-link" to="/stays">{t('catalog.reset')}</Link>
    </div>
  )
  return null
}
