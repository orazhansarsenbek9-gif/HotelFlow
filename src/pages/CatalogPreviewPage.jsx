import { useMemo, useCallback } from 'react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { useSearchParams } from 'react-router-dom'
import { destinations, stayTypes } from '../data/destinations.js'
import { paginateListings } from '../features/catalog/catalogSelectors.js'
import { useListings } from '../hooks/useListings.js'
import CatalogFeedback from '../features/catalog/CatalogFeedback.jsx'
import CatalogTabs from '../features/catalog/CatalogTabs.jsx'
import CatalogFilters from '../features/catalog/CatalogFilters.jsx'
import { readCatalogParams, catalogParams, catalogUrl, defaultFilters, buildSearchIndex, filterAndSortListings } from '../features/catalog/catalogFilters.js'
import CatalogPagination from '../features/catalog/CatalogPagination.jsx'
import { CompareShortcut } from '../features/favorites/ListingActions.jsx'
import ListingCard from '../features/catalog/ListingCard.jsx'

const cityOptions = [{ id: '', label: 'home.allCities' }, ...destinations.map(city => ({ id: city.id, label: `city.${city.id}.name` }))]
const typeOptions = [{ id: '', label: 'catalog.allTypes' }, ...stayTypes.map(type => ({ id: type.id, label: `type.${type.id}.title` }))]

export default function CatalogPage() {
  const { t } = useLanguage()
  const [params, setParams] = useSearchParams()
  // Page navigation must not repeat the full search and sort.
  const filterParams = new URLSearchParams(params)
  filterParams.delete('page')
  const filterQuery = filterParams.toString()
  const filters = useMemo(() => readCatalogParams(new URLSearchParams(filterQuery)), [filterQuery])
  const { cityId, typeId } = filters
  const { status, items, retry } = useListings()
  const searchIndex = useMemo(() => buildSearchIndex(items), [items])
  const matches = useMemo(() => filterAndSortListings(items, filters, searchIndex), [items, filters, searchIndex])
  const pageData = paginateListings(matches, params.get('page'))

  const changeFilters = useCallback((patch, replace = false) => {
    setParams(catalogParams({ ...filters, ...patch }), { replace })
  }, [filters, setParams])
  const resetFilters = useCallback(() => setParams(catalogParams(defaultFilters)), [setParams])

  return (
    <section className="catalog-page" aria-labelledby="catalog-title">
      <header className="catalog-heading">
        <h1 id="catalog-title">{t('nav.stays')}</h1>
        <p>{t('catalog.subtitle')} <span className="catalog-demo-label">{t('catalog.demoLabel')}</span></p>
      </header>
      <div className="catalog-navigation">
        <CatalogTabs label="catalog.cityFilter" options={cityOptions} value={cityId} linkFor={id => catalogUrl({ ...filters, cityId: id })} />
        <CatalogTabs label="catalog.typeFilter" options={typeOptions} value={typeId} linkFor={id => catalogUrl({ ...filters, typeId: id })} />
      </div>
      <CompareShortcut />
      <CatalogFilters filters={filters} onChange={changeFilters} onReset={resetFilters} />
      {status === 'success' && <div className="catalog-summary" aria-live="polite">
        <strong>{t('catalog.count', { count: matches.length })}</strong>
        {cityId && <span>{t('catalog.selectedCity')} <strong>{t(`city.${cityId}.name`)}</strong></span>}
        {typeId && <span>{t('catalog.selectedType')} <strong>{t(`type.${typeId}.title`)}</strong></span>}
      </div>}
      {status === 'success' && matches.length > 0 ? (
        <>
          <div className="listing-grid">{pageData.items.map(listing => <ListingCard key={listing.id} listing={listing} catalogSearch={params.toString()} />)}</div>
          <CatalogPagination page={pageData.page} totalPages={pageData.totalPages} linkFor={number => catalogUrl(filters, number)} />
        </>
      ) : (
        <CatalogFeedback status={status} retry={retry} empty={matches.length === 0} />
      )}
    </section>
  )
}
