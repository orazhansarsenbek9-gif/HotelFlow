import { destinations, stayTypes } from '../../data/destinations.js'
import { languages, translate } from '../../i18n/translations.js'

export const amenityOptions = ['wifi', 'breakfast', 'kitchen', 'parking']
export const ratingOptions = ['4', '4.5', '4.8']
export const guestOptions = ['1', '2', '3', '4', '5', '6', '8', '10']
export const sortOptions = ['recommended', 'priceAsc', 'priceDesc', 'ratingDesc']

export const defaultFilters = {
  cityId: '', typeId: '', query: '', minPrice: '', maxPrice: '',
  minRating: '', guests: '', amenities: [], sort: 'recommended',
}

function priceParam(value) {
  return /^\d{1,7}$/.test(value ?? '') ? value : ''
}

export function readCatalogParams(params) {
  const city = params.get('city')
  const type = params.get('type')
  const rating = params.get('rating')
  const guests = params.get('guests')
  const sort = params.get('sort')
  return {
    cityId: destinations.some(item => item.id === city) ? city : '',
    typeId: stayTypes.some(item => item.id === type) ? type : '',
    query: (params.get('q') ?? '').slice(0, 100),
    minPrice: priceParam(params.get('min')),
    maxPrice: priceParam(params.get('max')),
    minRating: ratingOptions.includes(rating) ? rating : '',
    guests: guestOptions.includes(guests) ? guests : '',
    amenities: amenityOptions.filter(item => params.getAll('amenity').includes(item)),
    sort: sortOptions.includes(sort) ? sort : 'recommended',
  }
}

export function catalogParams(filters = defaultFilters, page = 1) {
  const params = new URLSearchParams()
  if (filters.cityId) params.set('city', filters.cityId)
  if (filters.typeId) params.set('type', filters.typeId)
  if (filters.query) params.set('q', filters.query)
  if (filters.minPrice !== '') params.set('min', filters.minPrice)
  if (filters.maxPrice !== '') params.set('max', filters.maxPrice)
  if (filters.minRating) params.set('rating', filters.minRating)
  if (filters.guests) params.set('guests', filters.guests)
  for (const amenity of filters.amenities) params.append('amenity', amenity)
  if (filters.sort !== 'recommended') params.set('sort', filters.sort)
  if (page > 1) params.set('page', String(page))
  return params
}

export function catalogUrl(filters = defaultFilters, page = 1) {
  const search = catalogParams(filters, page).toString()
  return search ? `/stays?${search}` : '/stays'
}

export function normalizeSearch(value) {
  return String(value ?? '').normalize('NFC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

// Index all three languages once per data load, so language changes do not break search.
export function buildSearchIndex(items) {
  return new Map(items.map(item => {
    const keys = [
      item.nameKey,
      item.descriptionKey,
      item.areaKey,
      `city.${item.cityId}.name`,
      `listing.type.${item.typeId}`,
      `type.${item.typeId}.title`,
      ...item.amenities.map(amenity => `listing.amenity.${amenity}`),
    ]
    const text = languages.flatMap(({ code }) => keys.map(key => translate(code, key)))
    return [item.id, normalizeSearch([item.id, ...item.amenities, ...Object.values(item.names || {}), ...Object.values(item.descriptions || {}), ...text].join(' '))]
  }))
}

export function isInvalidPriceRange(filters) {
  return filters.minPrice !== '' && filters.maxPrice !== '' &&
    Number(filters.minPrice) > Number(filters.maxPrice)
}

export function filterAndSortListings(items, filters, searchIndex = buildSearchIndex(items)) {
  if (isInvalidPriceRange(filters)) return []
  const terms = normalizeSearch(filters.query).split(' ').filter(Boolean)
  const filtered = items.filter(item =>
    (!filters.cityId || item.cityId === filters.cityId) &&
    (!filters.typeId || item.typeId === filters.typeId) &&
    (filters.minPrice === '' || item.pricePerNight >= Number(filters.minPrice)) &&
    (filters.maxPrice === '' || item.pricePerNight <= Number(filters.maxPrice)) &&
    (!filters.minRating || item.rating >= Number(filters.minRating)) &&
    (!filters.guests || item.guests >= Number(filters.guests)) &&
    filters.amenities.every(amenity => item.amenities.includes(amenity)) &&
    terms.every(term => (searchIndex.get(item.id) ?? '').includes(term))
  )
  if (filters.sort === 'priceAsc') filtered.sort((a, b) => a.pricePerNight - b.pricePerNight)
  if (filters.sort === 'priceDesc') filtered.sort((a, b) => b.pricePerNight - a.pricePerNight)
  if (filters.sort === 'ratingDesc') filtered.sort((a, b) => b.rating - a.rating || a.pricePerNight - b.pricePerNight)
  return filtered
}

export function hasFilters(filters) {
  return Boolean(filters.cityId || filters.typeId || filters.query || filters.minPrice !== '' ||
    filters.maxPrice !== '' || filters.minRating || filters.guests || filters.amenities.length || filters.sort !== 'recommended')
}
