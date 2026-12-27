import { describe, it, expect } from 'vitest'
import { normalizeSaved, toggleSavedId, selectSavedListings, COMPARE_LIMIT } from './favoritesState.js'
import { listings } from '../../data/listings.js'

describe('saved state', () => {
  it('sanitizes storage and limits comparison to four unique IDs', () => {
    expect(normalizeSaved({ favoriteIds: ['valid', null, 'valid', 'bad id', 'other'], compareIds: ['a', 'a', 'b', 'c', 'd', 'e'] }))
      .toEqual({ favoriteIds: ['valid', 'other'], compareIds: ['a', 'b', 'c', 'd'] })
    expect(normalizeSaved(null)).toEqual({ favoriteIds: [], compareIds: [] })
  })
  it('toggles immutably and does not append when at the limit', () => {
    const ids = ['a', 'b', 'c', 'd']
    expect(toggleSavedId(ids, 'e', COMPARE_LIMIT)).toBe(ids)
    expect(toggleSavedId(ids, 'a', COMPARE_LIMIT)).toEqual(['b', 'c', 'd'])
    expect(toggleSavedId(['a'], 'b')).toEqual(['a', 'b'])
    expect(ids).toEqual(['a', 'b', 'c', 'd'])
  })
  it('resolves IDs in saved order and skips missing entries', () => {
    expect(selectSavedListings(listings, [listings[2].id, 'missing', listings[0].id])).toEqual([listings[2], listings[0]])
  })
})
