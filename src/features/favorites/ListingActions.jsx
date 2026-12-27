import { Heart, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFavorites } from './FavoritesContext.jsx'
import { COMPARE_LIMIT } from './favoritesState.js'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

export function FavoriteButton({ listing, compact = false }) {
  const { t } = useLanguage()
  const { favoriteIds, toggleFavorite } = useFavorites()
  const active = favoriteIds.includes(listing.id)
  const label = t(active ? 'favorites.remove' : 'favorites.add')
  return <button type="button" className={'saved-action favorite-action' + (active ? ' is-active' : '') + (compact ? ' is-compact' : '')}
    aria-label={label} title={label} aria-pressed={active} onClick={() => toggleFavorite(listing.id)}>
    <Heart size={19} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
    {!compact && <span>{label}</span>}
  </button>
}

export function CompareButton({ listing, compact = false }) {
  const { t } = useLanguage()
  const { compareIds, toggleCompare } = useFavorites()
  const active = compareIds.includes(listing.id)
  const full = compareIds.length >= COMPARE_LIMIT && !active
  const label = t(active ? 'compare.remove' : 'compare.add')
  return <button type="button" className={'saved-action compare-action' + (active ? ' is-active' : '') + (compact ? ' is-compact' : '')}
    aria-label={label} title={full ? t('compare.limit', { count: COMPARE_LIMIT }) : label} aria-pressed={active} disabled={full} onClick={() => toggleCompare(listing.id)}>
    <Scale size={19} aria-hidden="true" />
    {!compact && <span>{label}</span>}
  </button>
}

export function CompareShortcut() {
  const { t } = useLanguage()
  const { compareIds } = useFavorites()
  if (!compareIds.length) return null
  return <div className="compare-shortcut">
    <span role="status">{t('compare.selected', { count: compareIds.length, max: COMPARE_LIMIT })}{compareIds.length === COMPARE_LIMIT && ' · ' + t('compare.limit', { count: COMPARE_LIMIT })}</span>
    <Link className="primary-link" to="/compare"><Scale size={18} aria-hidden="true" />{t('nav.compare')}</Link>
  </div>
}
