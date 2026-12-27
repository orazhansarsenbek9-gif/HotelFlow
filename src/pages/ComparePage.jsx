import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useFavorites } from '../features/favorites/FavoritesContext.jsx'
import { COMPARE_LIMIT, selectSavedListings } from '../features/favorites/favoritesState.js'
import { CompareButton, FavoriteButton } from '../features/favorites/ListingActions.jsx'
import { useListings } from '../hooks/useListings.js'
import CatalogFeedback from '../features/catalog/CatalogFeedback.jsx'
import { formatListingPrice, formatListingRating } from '../features/detail/listingFormatting.js'

export default function ComparePage() {
  const { t, language } = useLanguage()
  const { compareIds, clearCompare } = useFavorites()
  const { items, status, retry } = useListings()
  const selected = useMemo(() => selectSavedListings(items, compareIds), [items, compareIds])
  const cheapest = selected.length > 1 ? Math.min(...selected.map(item => item.pricePerNight)) : null
  const rows = [
    { key: 'detail.nightlyPrice', render: item => <><strong>{formatListingPrice(item.pricePerNight, language)} ₸</strong> <small>{t('listing.night')}</small>{item.pricePerNight === cheapest && <span className="compare-best">{t('compare.lowest')}</span>}</> },
    { key: 'catalog.cityFilter', render: item => t(`city.${item.cityId}.name`) },
    { key: 'catalog.typeFilter', render: item => t(`listing.type.${item.typeId}`) },
    { key: 'detail.location', render: item => t(item.areaKey) },
    { key: 'compare.rating', render: item => formatListingRating(item.rating, language) + ' / 5' },
    { key: 'detail.capacity', render: item => item.guests },
    { key: 'detail.bedrooms', render: item => item.bedrooms },
    { key: 'compare.amenities', render: item => item.amenities.map(amenity => t(`listing.amenity.${amenity}`)).join(' · ') || '—' },
  ]
  return <section className="compare-page">
    <header className="catalog-heading"><h1>{t('nav.compare')}</h1><p>{t('compare.subtitle', { max: COMPARE_LIMIT })} <span className="catalog-demo-label">{t('catalog.demoLabel')}</span></p></header>
    <div className="compare-toolbar">
      <Link className="primary-link" to="/stays">{t('compare.choose')}</Link>
      <Link className="detail-back" to="/favorites">{t('nav.favorites')}</Link>
      {!!compareIds.length && <button type="button" className="saved-action" onClick={clearCompare}>{t('compare.clear')}</button>}
    </div>
    {!compareIds.length ? <div className="catalog-feedback"><Scale size={36} aria-hidden="true" /><h2>{t('compare.empty')}</h2><p>{t('compare.subtitle', { max: COMPARE_LIMIT })}</p></div>
      : status !== 'success' ? <CatalogFeedback status={status} retry={retry} /> : <>
        {selected.length < compareIds.length && <p className="saved-notice">{t('favorites.unavailable')}</p>}
        {selected.length === 1 && <p className="saved-notice">{t('compare.needMore')}</p>}
        {selected.length > 1 && <p className="compare-scroll-hint">{t('compare.scrollHint')}</p>}
        {!!selected.length && <div className="compare-table-wrap" tabIndex={0} role="region" aria-label={t('compare.table')}>
          <table className="compare-table">
            <caption className="sr-only">{t('compare.table')}</caption>
            <thead><tr><th scope="col">{t('compare.feature')}</th>{selected.map(item => <th scope="col" key={item.id}>
              <img src={item.image} alt={t(item.descriptionKey)} loading="lazy" />
              <Link to={`/stays/${item.id}`}>{t(item.nameKey)} · {t(`city.${item.cityId}.name`)}</Link>
              <div className="compare-column-actions"><FavoriteButton listing={item} compact /><CompareButton listing={item} compact /></div>
            </th>)}</tr></thead>
            <tbody>{rows.map(row => <tr key={row.key}><th scope="row">{t(row.key)}</th>{selected.map(item => <td key={item.id}>{row.render(item)}</td>)}</tr>)}</tbody>
          </table>
        </div>}
      </>}
  </section>
}
