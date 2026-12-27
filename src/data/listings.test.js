import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { listings, selectListings, paginateListings } from './listings.js'
import { destinations, stayTypes } from './destinations.js'
import { translations, translate } from '../i18n/translations.js'

describe('fictional accommodation fixtures', () => {
  it('contains 150 unique items with 10 per city and type', () => {
    expect(listings).toHaveLength(150)
    expect(new Set(listings.map(item => item.id)).size).toBe(150)
    expect(new Set(listings.map(item => item.image)).size).toBe(150)
    for (const { id: cityId } of destinations) {
      expect(selectListings(listings, { cityId })).toHaveLength(30)
      for (const { id: typeId } of stayTypes) expect(selectListings(listings, { cityId, typeId })).toHaveLength(10)
    }
  })
  it('has a distinct image file and content hash for every listing', () => {
    const hashes = listings.map(item => {
      const bytes = readFileSync(join(process.cwd(), 'public', item.image.slice(1)))
      expect(bytes.length).toBeGreaterThan(1000)
      expect(bytes.toString('ascii', 8, 12)).toBe('WEBP')
      return createHash('sha256').update(bytes).digest('hex')
    })
    expect(new Set(hashes).size).toBe(150)
  })
  it('uses valid demo prices, ratings, capacity and coordinates', () => {
    for (const item of listings) {
      expect(item.isDemo).toBe(true)
      expect(item.pricePerNight).toBeGreaterThan(0)
      expect(item.rating).toBeGreaterThanOrEqual(4)
      expect(item.rating).toBeLessThanOrEqual(5)
      expect(item.guests).toBeGreaterThanOrEqual(2)
      expect(item.bedrooms).toBeGreaterThanOrEqual(1)
      expect(item.coordinates.lat).toBeGreaterThan(40)
      expect(item.coordinates.lat).toBeLessThan(56)
      expect(item.coordinates.lng).toBeGreaterThan(45)
      expect(item.coordinates.lng).toBeLessThan(88)
      expect(item.image).toMatch(/^\/images\/stays\//)
    }
  })
  it('localizes listing name, broad area, type and descriptions in all three languages', () => {
    for (const item of listings) {
      for (const locale of Object.keys(translations)) {
        for (const key of [item.nameKey, item.areaKey, item.descriptionKey, `listing.type.${item.typeId}`, `listing.description.${item.typeId}`]) {
          expect(translate(locale, key)).not.toBe(key)
        }
      }
    }
  })
  it('clamps invalid and out of range pagination', () => {
    expect(paginateListings(listings, '999').page).toBe(13)
    expect(paginateListings(listings, '-1').page).toBe(1)
    expect(paginateListings(listings, 'abc').page).toBe(1)
    expect(paginateListings(listings, '13').items).toHaveLength(6)
    expect(paginateListings([], 4)).toEqual({ page: 1, totalPages: 1, items: [] })
  })
})
