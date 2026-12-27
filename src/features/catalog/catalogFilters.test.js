import { describe, expect, it } from 'vitest'
import { listings } from '../../data/listings.js'
import { buildSearchIndex, catalogParams, catalogUrl, defaultFilters, filterAndSortListings, hasFilters, isInvalidPriceRange, readCatalogParams } from './catalogFilters.js'

const index = buildSearchIndex(listings)
function apply(patch) {
  return filterAndSortListings(listings, { ...defaultFilters, ...patch }, index)
}

describe('catalog filter selectors', () => {
  it('searches all three languages independent of the current interface', () => {
    const queries = ['алматы қонақүй', 'АЛМАТЫ ОТЕЛЬ', 'Almaty hotel']
    for (const query of queries) {
      const results = apply({ query })
      expect(results).toHaveLength(10)
      expect(results.every(item => item.cityId === 'almaty' && item.typeId === 'hotel')).toBe(true)
    }
    expect(apply({ query: 'morning light' })).toHaveLength(15)
  })
  it('combines price, rating, capacity, category and amenity criteria', () => {
    const query = { cityId: 'almaty', typeId: 'cottage', minPrice: '40000', maxPrice: '65000', minRating: '4.5', guests: '6', amenities: ['parking', 'kitchen'] }
    const result = apply(query)
    expect(result.length).toBeGreaterThan(0)
    expect(result.every(item => item.cityId === 'almaty' && item.typeId === 'cottage' &&
      item.pricePerNight >= 40000 && item.pricePerNight <= 65000 && item.rating >= 4.5 &&
      item.guests >= 6 && item.amenities.includes('parking') && item.amenities.includes('kitchen'))).toBe(true)
  })
  it('treats bounds as inclusive and invalid ranges as empty', () => {
    const p = listings[0].pricePerNight
    expect(apply({ minPrice: String(p), maxPrice: String(p) }).some(item => item.id === listings[0].id)).toBe(true)
    expect(isInvalidPriceRange({ minPrice: '80000', maxPrice: '10000' })).toBe(true)
    expect(apply({ minPrice: '80000', maxPrice: '10000' })).toEqual([])
  })
  it('sorts without mutating original data', () => {
    const original = listings.map(item => item.id)
    const ascending = apply({ sort: 'priceAsc' })
    const descending = apply({ sort: 'priceDesc' })
    const rated = apply({ sort: 'ratingDesc' })
    expect(ascending.map(item => item.pricePerNight)).toEqual([...ascending].map(item => item.pricePerNight).sort((a, b) => a - b))
    expect(descending.map(item => item.pricePerNight)).toEqual([...descending].map(item => item.pricePerNight).sort((a, b) => b - a))
    expect(rated.map(item => item.rating)).toEqual([...rated].map(item => item.rating).sort((a,b) => b-a))
    expect(listings.map(item => item.id)).toEqual(original)
  })
  it('roundtrips shareable filters and rejects invalid URL values', () => {
    const filters = { ...defaultFilters, cityId: 'aktau', query: 'Көкжиек', minPrice: '0', maxPrice: '40000', minRating: '4.5', guests: '4', amenities: ['wifi', 'kitchen'], sort: 'priceAsc' }
    const url = catalogParams(filters, 3)
    expect(readCatalogParams(url)).toEqual(filters)
    expect(url.get('page')).toBe('3')
    expect(catalogUrl(defaultFilters)).toBe('/stays')
    const invalid = readCatalogParams(new URLSearchParams('city=unknown&type=bad&min=-2&max=evil&rating=99&guests=-1&sort=wrong&amenity=bad'))
    expect(invalid).toEqual(defaultFilters)
    expect(hasFilters(invalid)).toBe(false)
  })
})
