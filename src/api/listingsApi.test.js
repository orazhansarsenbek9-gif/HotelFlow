import { afterEach, describe, it, expect, vi } from 'vitest'
import { fetchListings, fetchListing } from './listingsApi.js'
import { listings } from '../data/listings.js'

afterEach(() => vi.unstubAllGlobals())
function mockItems(items) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ items, total: items.length }) }))
}

describe('listing API contract', () => {
  it('accepts all 150 valid fixtures', async () => {
    mockItems(listings)
    expect(await fetchListings()).toHaveLength(150)
  })
  it.each([
    { pricePerNight: -1 }, { rating: 8 }, { guests: 0 }, { cityId: 'unknown' },
    { coordinates: { lat: 100, lng: 180 } }, { amenities: [123] },
  ])('rejects malformed listing %j', async patch => {
    mockItems([{ ...listings[0], ...patch }])
    await expect(fetchListings()).rejects.toThrow('INVALID_LISTINGS_RESPONSE')
  })
  it('rejects duplicate IDs', async () => {
    mockItems([listings[0], listings[0]])
    await expect(fetchListings()).rejects.toThrow('INVALID_LISTINGS_RESPONSE')
  })
  it('rejects invalid details', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ item: { ...listings[0], pricePerNight: -100 } }) }))
    await expect(fetchListing(listings[0].id)).rejects.toThrow('INVALID_LISTING_RESPONSE')
  })
})
