import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'
import { amenityOptions, ratingOptions, guestOptions, sortOptions, hasFilters, isInvalidPriceRange } from './catalogFilters.js'

export default function CatalogFilters({ filters, onChange, onReset }) {
  const { language, t } = useLanguage()
  const invalidRange = isInvalidPriceRange(filters)
  const numberFormat = new Intl.NumberFormat({ kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-KZ' }[language])
  const changePrice = (key, value) => onChange({ [key]: value.replace(/\D/g, '').slice(0, 7) }, true)
  function toggleAmenity(amenity, checked) {
    onChange({ amenities: checked ? [...filters.amenities, amenity] : filters.amenities.filter(item => item !== amenity) })
  }
  return (
    <section className="catalog-filter-panel" aria-labelledby="filters-title">
      <div className="filter-panel-heading">
        <h2 id="filters-title"><SlidersHorizontal size={19} aria-hidden="true" />{t('filter.title')}</h2>
        <button type="button" className="filter-reset" disabled={!hasFilters(filters)} onClick={onReset}>
          <X size={17} aria-hidden="true" />{t('filter.reset')}
        </button>
      </div>
      <div className="filter-search-row">
        <label className="filter-field" htmlFor="catalog-query">
          <span>{t('filter.search')}</span>
          <span className="catalog-search-input">
            <Search size={18} aria-hidden="true" />
            <input id="catalog-query" type="search" value={filters.query} maxLength={100}
              placeholder={t('filter.searchPlaceholder')} onChange={event => onChange({ query: event.target.value }, true)} />
          </span>
        </label>
        <label className="filter-field" htmlFor="catalog-sort">
          <span>{t('filter.sort')}</span>
          <select id="catalog-sort" value={filters.sort} onChange={event => onChange({ sort: event.target.value })}>
            {sortOptions.map(sort => <option key={sort} value={sort}>{t(`filter.sort.${sort}`)}</option>)}
          </select>
        </label>
      </div>
      <div className="filter-detail-row">
        <label className="filter-field" htmlFor="catalog-min-price">
          <span>{t('filter.minPrice')}</span>
          <input id="catalog-min-price" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={7}
            placeholder="0" value={filters.minPrice}
            aria-invalid={invalidRange} aria-describedby={invalidRange ? 'price-range-error' : undefined}
            onChange={event => changePrice('minPrice', event.target.value)} />
        </label>
        <label className="filter-field" htmlFor="catalog-max-price">
          <span>{t('filter.maxPrice')}</span>
          <input id="catalog-max-price" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={7}
            placeholder={t('filter.any')} value={filters.maxPrice}
            aria-invalid={invalidRange} aria-describedby={invalidRange ? 'price-range-error' : undefined}
            onChange={event => changePrice('maxPrice', event.target.value)} />
        </label>
        <label className="filter-field" htmlFor="catalog-rating">
          <span>{t('filter.rating')}</span>
          <select id="catalog-rating" value={filters.minRating} onChange={event => onChange({ minRating: event.target.value })}>
            <option value="">{t('filter.any')}</option>
            {ratingOptions.map(rating => <option key={rating} value={rating}>{numberFormat.format(Number(rating))}+</option>)}
          </select>
        </label>
        <label className="filter-field" htmlFor="catalog-guests">
          <span>{t('filter.guests')}</span>
          <select id="catalog-guests" value={filters.guests} onChange={event => onChange({ guests: event.target.value })}>
            <option value="">{t('filter.any')}</option>
            {guestOptions.map(guests => <option key={guests} value={guests}>{guests}+</option>)}
          </select>
        </label>
      </div>
      {invalidRange && <p className="filter-error" id="price-range-error" role="alert">{t('filter.invalidRange')}</p>}
      <fieldset className="filter-amenities">
        <legend>{t('filter.amenities')}</legend>
        {amenityOptions.map(amenity => (
          <label key={amenity} className="amenity-option">
            <input type="checkbox" checked={filters.amenities.includes(amenity)} onChange={event => toggleAmenity(amenity, event.target.checked)} />
            {t(`listing.amenity.${amenity}`)}
          </label>
        ))}
      </fieldset>
    </section>
  )
}
