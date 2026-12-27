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
    expect(readMapParams(new URLSearchParams('city=unknown&type=invalid'))).toEqual({ cityId: '', typeId: '', listingId: '' })
  })
  it('preserves valid deep link and removes selection when city is cleared', () => {
    const state = { cityId: 'almaty', typeId: 'hotel', listingId: 'almaty-hotel-01' }
    expect(readMapParams(mapParams(state))).toEqual(state)
    expect(mapParams({ ...state, cityId: '' }).has('listing')).toBe(false)
  })
})
