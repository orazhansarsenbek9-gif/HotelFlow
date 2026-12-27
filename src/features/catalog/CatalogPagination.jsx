import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

export default function CatalogPagination({ page, totalPages, linkFor }) {
  const { t } = useLanguage()
  if (totalPages <= 1) return null
  return (
    <nav className="catalog-pagination" aria-label={t('catalog.pagination')}>
      {page > 1
        ? <Link to={linkFor(page - 1)}><ChevronLeft size={18} aria-hidden="true" />{t('catalog.prev')}</Link>
        : <span aria-disabled="true"><ChevronLeft size={18} aria-hidden="true" />{t('catalog.prev')}</span>}
      <span aria-current="page">{t('catalog.page', { page, total: totalPages })}</span>
      {page < totalPages
        ? <Link to={linkFor(page + 1)}>{t('catalog.next')}<ChevronRight size={18} aria-hidden="true" /></Link>
        : <span aria-disabled="true">{t('catalog.next')}<ChevronRight size={18} aria-hidden="true" /></span>}
    </nav>
  )
}
