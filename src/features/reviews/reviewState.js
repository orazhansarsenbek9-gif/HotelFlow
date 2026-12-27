import { validUsername } from '../auth/localAccounts.js'

export const REVIEW_STORAGE_KEY = 'hotelflow.reviews.v1'
export const REVIEW_LIMIT = 500
export const validListingId = id => typeof id === 'string' && /^[a-z0-9-]{1,100}$/.test(id)

export function validateReview(rating, comment) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'review.ratingRequired'
  if (typeof comment !== 'string' || comment.trim().length < 5 || comment.trim().length > 500) return 'review.commentRequired'
  return null
}

export function readReviews(raw) {
  try {
    const rows = JSON.parse(raw)
    if (!Array.isArray(rows)) return []
    const seen = new Set()
    return rows.filter(row => {
      if (!row || !validListingId(row.listingId) || !validUsername(row.userId) ||
          validateReview(row.rating, row.comment) || !Number.isSafeInteger(row.updatedAt) ||
          row.updatedAt < 0 || row.updatedAt > 8640000000000000) return false
      const key = row.listingId + ':' + row.userId
      if (seen.has(key)) return false
      seen.add(key)
      return true
    }).slice(0, REVIEW_LIMIT).map(({ listingId, userId, rating, comment, updatedAt }) => ({
      listingId, userId, rating, comment: comment.trim(), updatedAt,
    }))
  } catch { return [] }
}

export function indexReviews(rows) {
  const index = new Map()
  for (const row of rows) {
    if (!index.has(row.listingId)) index.set(row.listingId, [])
    index.get(row.listingId).push(row)
  }
  for (const group of index.values()) group.sort((a, b) => b.updatedAt - a.updatedAt)
  return index
}

export function reviewSummary(rows = []) {
  const count = rows.length
  return {
    count,
    average: count ? Math.round(rows.reduce((sum, row) => sum + row.rating, 0) / count * 10) / 10 : null,
  }
}

export function applyReviewRating(listing, index) {
  if (!listing) return listing
  const { count, average } = reviewSummary(index.get(listing.id))
  return { ...listing, rating: average ?? listing.rating, reviewCount: count }
}
