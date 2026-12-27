import { useMemo } from 'react'
import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useFavorites } from '../features/favorites/FavoritesContext.jsx'
import { selectSavedListings } from '../features/favorites/favoritesState.js'
import { useListings } from '../hooks/useListings.js'
import ListingCard from '../features/catalog/ListingCard.jsx'
import CatalogFeedback from '../features/catalog/CatalogFeedback.jsx'
import { CompareShortcut } from '../features/favorites/ListingActions.jsx'

export default function FavoritesPage() {
  const { t } = useLanguage()
  const { favoriteIds } = useFavorites()
  const { status, items, retry } = useListings()
  const saved = useMemo(() => selectSavedListings(items, favoriteIds), [items, favoriteIds])
  return <section className="favorites-page">
    <header className="catalog-heading"><h1>{t('nav.favorites')}</h1><p>{t('favorites.subtitle')}</p></header>
    <CompareShortcut />
    {!favoriteIds.length ? <div className="catalog-feedback">
      <Heart size={36} aria-hidden="true" /><h2>{t('favorites.empty')}</h2>
      <Link className="primary-link" to="/stays">{t('catalog.reset')}</Link>
    </div> : status !== 'success' ? <CatalogFeedback status={status} retry={retry} /> : <>
      <p className="saved-count" role="status">{t('favorites.count', { count: saved.length })}</p>
      {saved.length < favoriteIds.length && <p className="saved-notice">{t('favorites.unavailable')}</p>}
      {saved.length ? <div className="listing-grid">{saved.map(listing => <ListingCard listing={listing} key={listing.id} />)}</div> : <Link className="primary-link" to="/stays">{t('catalog.reset')}</Link>}
    </>}
  </section>
}
