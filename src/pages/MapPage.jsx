import { FavoriteButton, CompareButton, CompareShortcut } from '../features/favorites/ListingActions.jsx'
import { lazy, Suspense, useCallback, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, MapPin, X } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext.jsx'
import { destinations, stayTypes } from '../data/destinations.js'
import { useListings } from '../hooks/useListings.js'
import CatalogFeedback from '../features/catalog/CatalogFeedback.jsx'
import { formatListingPrice } from '../features/detail/listingFormatting.js'
import { readMapParams, mapParams, selectMapData, mapBudgets } from '../features/map/mapSelectors.js'

const InteractiveMap = lazy(() => import('../features/map/InteractiveMap.jsx'))

export default function MapPage() {
  const { t, language } = useLanguage()
  const [params, setParams] = useSearchParams()
  const { cityId, typeId, listingId, maxPrice } = readMapParams(params)
  const { status, items, retry } = useListings()
  const { cities, stays } = useMemo(() => selectMapData(items, cityId, typeId, maxPrice), [items, cityId, typeId, maxPrice])
  const selected = stays.find(stay => stay.id === listingId)
  const chooseCity = useCallback(id => setParams(mapParams({ cityId: id, typeId, maxPrice })), [setParams, typeId, maxPrice])
  const chooseStay = useCallback(id => setParams(mapParams({ cityId, typeId, maxPrice, listingId: id })), [setParams, cityId, typeId, maxPrice])

  return (
    <section className="map-page" aria-labelledby="map-page-title">
      <header className="catalog-heading">
        <h1 id="map-page-title">{t('nav.map')}</h1>
        <p>{t('map.subtitle')} <span className="catalog-demo-label">{t('map.demo')}</span></p>
      </header>
      <div className="map-toolbar">
        <label>{t('map.citySelect')}
          <select value={cityId} onChange={event => chooseCity(event.target.value)}>
            <option value="">{t('map.allCities')}</option>
            {destinations.map(city => <option key={city.id} value={city.id}>{t(`city.${city.id}.name`)}</option>)}
          </select>
        </label>
        <label>{t('catalog.typeFilter')}
          <select value={typeId} onChange={event => setParams(mapParams({ cityId, typeId: event.target.value, maxPrice }))}>
            <option value="">{t('catalog.allTypes')}</option>
            {stayTypes.map(type => <option key={type.id} value={type.id}>{t(`type.${type.id}.title`)}</option>)}
          </select>
        </label>
        <label>{t('map.budget')}
          <select value={maxPrice} onChange={event => setParams(mapParams({ cityId, typeId, maxPrice: event.target.value }))}>
            <option value="">{t('map.noLimit')}</option>
            {mapBudgets.map(price => <option key={price} value={price}>{t('map.budgetUpTo', { price: formatListingPrice(Number(price), language) })}</option>)}
          </select>
        </label>
        <Link className="detail-back" to={`/stays?${mapParams({ cityId, typeId, maxPrice })}`}>{t('nav.stays')} <ArrowRight size={17} /></Link>
      </div>
      <CompareShortcut />
      {status !== 'success' ? <CatalogFeedback status={status} retry={retry} /> : (
        <div className="map-layout">
          <div className="map-main">
            <Suspense fallback={<div className="map-loading" role="status">{t('map.loading')}</div>}>
              <InteractiveMap cities={cities} stays={stays} cityId={cityId} selectedId={selected?.id} onCity={chooseCity} onStay={chooseStay} />
            </Suspense>
            <p className="map-nightly-hint">{t('map.nightlyHint')}</p>
            {cityId && <div className="map-legend">{stayTypes.filter(type => !typeId || type.id === typeId).map(type => <span key={type.id}><i className={`map-legend-${type.id}`} />{t(`type.${type.id}.title`)}</span>)}</div>}
            {selected && <article className="map-preview" aria-label={t('map.selectedStay')}>
              <img src={selected.image} alt={t(selected.descriptionKey)} />
              <div>
                <span className="map-preview-type">{t(`listing.type.${selected.typeId}`)}</span>
                <h2>{t(selected.nameKey)}</h2>
                <p><MapPin size={16} /> {t(`city.${selected.cityId}.name`)} · {t(selected.areaKey)}</p>
                <div className="map-preview-price"><strong>{formatListingPrice(selected.pricePerNight, language)} ₸</strong> <span>{t('listing.night')}</span></div>
                <div className="map-preview-actions"><FavoriteButton listing={selected} compact /><CompareButton listing={selected} compact />
                <Link className="primary-link" to={`/stays/${selected.id}`}>{t('detail.view')} <ArrowRight size={17} /></Link></div>
              </div>
              <button className="map-close" aria-label={t('map.closeSelection')} onClick={() => chooseStay('')} type="button"><X size={20} /></button>
            </article>}
          </div>
          <aside className="map-sidebar" aria-label={cityId ? t('map.selectStay') : t('map.cities')}>
            <h2>{cityId ? t(`city.${cityId}.name`) : t('map.cities')}</h2>
            <p aria-live="polite">{cityId ? t('map.count', { count: stays.length }) : t('map.selectCity')}</p>
            {!cityId ? <ul className="map-list">{cities.map(city => <li key={city.id}>
              <button type="button" onClick={() => chooseCity(city.id)}><MapPin size={19} /><span><strong>{t(`city.${city.id}.name`)}</strong><small>{t('map.count', { count: city.count })}</small></span><strong className="map-list-price">{city.minPrice === null ? t('map.noPrice') : t('map.fromPrice', { price: formatListingPrice(city.minPrice, language) })}</strong><ArrowRight size={17} /></button>
            </li>)}</ul> : stays.length ? <ul className="map-list">{stays.map(stay => <li key={stay.id}>
              <button type="button" aria-pressed={selected?.id === stay.id} onClick={() => chooseStay(stay.id)}><i className={`map-list-dot map-legend-${stay.typeId}`} /><span><strong>{t(stay.nameKey)}</strong><small>{t(`listing.type.${stay.typeId}`)} · {t(stay.areaKey)}</small></span><strong className="map-list-price">{formatListingPrice(stay.pricePerNight, language)} ₸</strong><ArrowRight size={17} /></button>
            </li>)}</ul> : <p>{t('catalog.empty')}</p>}
          </aside>
        </div>
      )}
    </section>
  )
}
