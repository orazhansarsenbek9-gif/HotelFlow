import { describe, it, expect } from 'vitest'
import { listings } from '../../data/listings.js'
import { readMapParams, mapParams, selectMapData } from './mapSelectors.js'

describe('map data and URL', () => {
  it('shows five cities with thirty locations each', () => {
    const { cities, stays } = selectMapData(listings, '', '')
    expect(cities.map(city => city.count)).toEqual([30, 30, 30, 30, 30])
    expect(stays).toEqual([])
  })
  it('filters city and category together', () => {
    const { cities, stays } = selectMapData(listings, 'aktau', 'cottage')
    expect(cities.every(city => city.count === 10)).toBe(true)
    expect(stays).toHaveLength(10)
    expect(stays.every(item => item.cityId === 'aktau' && item.typeId === 'cottage')).toBe(true)
  })
  it('rejects invalid city or category values', () => {
    expect(readMapParams(new URLSearchParams('city=unknown&type=invalid'))).toEqual({ cityId: '', typeId: '', listingId: '', maxPrice: '' })
  })
  it('preserves valid deep link and removes selection when city is cleared', () => {
    const state = { cityId: 'almaty', typeId: 'hotel', listingId: 'almaty-hotel-01', maxPrice: '30000' }
    expect(readMapParams(mapParams(state))).toEqual(state)
    expect(mapParams({ ...state, cityId: '' }).has('listing')).toBe(false)
  })
})

describe('map prices and budget', () => {
  it('derives every city minimum from current listings and category', () => {
    for (const typeId of ['', 'hotel', 'cottage', 'apartment']) {
      const { cities } = selectMapData(listings, '', typeId)
      for (const city of cities) {
        const matching = listings.filter(item => item.cityId === city.id && (!typeId || item.typeId === typeId))
        expect(city.minPrice).toBe(Math.min(...matching.map(item => item.pricePerNight)))
      }
    }
  })
  it('honors the maximum nightly budget, including its boundary', () => {
    const fixtures = [
      { ...listings[0], pricePerNight: 20000 },
      { ...listings[1], pricePerNight: 20001 },
      { ...listings[2], pricePerNight: 12000 },
    ]
    const data = selectMapData(fixtures, 'almaty', 'hotel', '20000')
    expect(data.stays.map(item => item.pricePerNight)).toEqual([20000, 12000])
    expect(data.cities.find(city => city.id === 'almaty')).toMatchObject({ count: 2, minPrice: 12000 })
    expect(data.cities.find(city => city.id === 'aktau')).toMatchObject({ count: 0, minPrice: null })
  })
  it('has no fabricated minimum for an empty result', () => {
    const data = selectMapData([], 'almaty', 'hotel')
    expect(data.cities.every(city => city.count === 0 && city.minPrice === null)).toBe(true)
    expect(data.stays).toEqual([])
  })
  it('ignores invalid budget parameters', () => {
    expect(readMapParams(new URLSearchParams('city=almaty&max=-1')).maxPrice).toBe('')
    expect(mapParams({ cityId: 'almaty', maxPrice: 'oops' }).has('max')).toBe(false)
  })
})
