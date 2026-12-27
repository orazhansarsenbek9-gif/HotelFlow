import { describe, it, expect } from 'vitest'
import { validateReview, readReviews, indexReviews, reviewSummary, applyReviewRating } from './reviewState.js'
const row = { listingId: 'almaty-hotel-01', userId: 'traveler-one', rating: 4, comment: 'Good stay', updatedAt: 1000 }

describe('review state', () => {
  it('validates stars and comment limits', () => {
    expect(validateReview(0, 'Good stay')).toBe('review.ratingRequired')
    expect(validateReview(4.5, 'Good stay')).toBe('review.ratingRequired')
    expect(validateReview(5, '   ')).toBe('review.commentRequired')
    expect(validateReview(5, 'x'.repeat(501))).toBe('review.commentRequired')
    expect(validateReview(5, '  Good stay  ')).toBeNull()
  })
  it('rejects corrupt and duplicate reviews, keeps only valid fields', () => {
    const rows = [row, { ...row, rating: 2 }, { ...row, userId: 'guest-two', rating: 5, comment: '  Nice place  ', private: 'ignored' }, { ...row, listingId: '../invalid' }, { ...row, updatedAt: -1 }, null]
    expect(readReviews(JSON.stringify(rows))).toEqual([row, { ...row, userId: 'guest-two', rating: 5, comment: 'Nice place' }])
    expect(readReviews('{bad')).toEqual([])
    expect(readReviews('{}')).toEqual([])
  })
  it('computes an average per property, isolates IDs and keeps fixture rating without reviews', () => {
    const index = indexReviews([row, { ...row, rating: 5, userId: 'guest-two', updatedAt: 2000 }, { ...row, listingId: 'astana-hotel-01', rating: 1 }])
    expect(reviewSummary(index.get(row.listingId))).toEqual({ count: 2, average: 4.5 })
    expect(index.get(row.listingId)[0].userId).toBe('guest-two')
    expect(applyReviewRating({ id: row.listingId, rating: 4.2 }, index)).toEqual({ id: row.listingId, rating: 4.5, reviewCount: 2 })
    expect(applyReviewRating({ id: 'other', rating: 4.2 }, index)).toEqual({ id: 'other', rating: 4.2, reviewCount: 0 })
  })
})
