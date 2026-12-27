import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useSearchParams } from 'react-router-dom'
import { destinations, stayTypes } from '../data/destinations.js'
import { selectListings, paginateListings } from '../features/catalog/catalogSelectors.js'
import { useListings } from '../hooks/useListings.js'
import CatalogFeedback from '../features/catalog/CatalogFeedback.jsx'
import CatalogTabs, { catalogUrl } from '../features/catalog/CatalogTabs.jsx'
import CatalogPagination from '../features/catalog/CatalogPagination.jsx'
import ListingCard from '../features/catalog/ListingCard.jsx'

const cityOptions = [{ id: '', label: 'home.allCities' }, ...destinations.map(city => ({ id: city.id, label: `city.${city.id}.name` }))]
const typeOptions = [{ id: '', label: 'catalog.allTypes' }, ...stayTypes.map(type => ({ id: type.id, label: `type.${type.id}.title` }))]

export default function CatalogPage() {
  const { t } = useLanguage()
  const [params] = useSearchParams()
  const cityId = destinations.find(item => item.id === params.get('city'))?.id || ''
  const typeId = stayTypes.find(item => item.id === params.get('type'))?.id || ''
  const { status, items, retry } = useListings()
  const matches = selectListings(items, { cityId, typeId })
  const pageData = paginateListings(matches, params.get('page'))

  return (
    <section className="catalog-page" aria-labelledby="catalog-title">
      <header className="catalog-heading">
        <h1 id="catalog-title">{t('nav.stays')}</h1>
        <p>{t('catalog.subtitle')} <span className="catalog-demo-label">{t('catalog.demoLabel')}</span></p>
      </header>
      <div className="catalog-navigation">
        <CatalogTabs label="catalog.cityFilter" options={cityOptions} value={cityId} linkFor={id => catalogUrl(id, typeId)} />
        <CatalogTabs label="catalog.typeFilter" options={typeOptions} value={typeId} linkFor={id => catalogUrl(cityId, id)} />
      </div>
      {status === 'success' && <div className="catalog-summary" aria-live="polite">
        <strong>{t('catalog.count', { count: matches.length })}</strong>
        {cityId && <span>{t('catalog.selectedCity')} <strong>{t(`city.${cityId}.name`)}</strong></span>}
        {typeId && <span>{t('catalog.selectedType')} <strong>{t(`type.${typeId}.title`)}</strong></span>}
      </div>}
      {status === 'success' && matches.length > 0 ? (
        <>
          <div className="listing-grid">{pageData.items.map(listing => <ListingCard key={listing.id} listing={listing} />)}</div>
          <CatalogPagination page={pageData.page} totalPages={pageData.totalPages} linkFor={number => catalogUrl(cityId, typeId, number)} />
        </>
      ) : (
        <CatalogFeedback status={status} retry={retry} empty={matches.length === 0} />
      )}
    </section>
  )
}
