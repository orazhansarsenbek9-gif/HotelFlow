import { Link } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

export function catalogUrl(cityId = '', typeId = '', page = 1) {
  const params = new URLSearchParams()
  if (cityId) params.set('city', cityId)
  if (typeId) params.set('type', typeId)
  if (page > 1) params.set('page', String(page))
  const search = params.toString()
  return search ? `/stays?${search}` : '/stays'
}

export default function CatalogTabs({ label, options, value, linkFor }) {
  const { t } = useLanguage()
  return (
    <nav className="catalog-tabs" aria-label={t(label)}>
      {options.map(option => (
        <Link key={option.id || 'all'} to={linkFor(option.id)} aria-current={option.id === value ? 'page' : undefined}>{t(option.label)}</Link>
      ))}
    </nav>
  )
}
