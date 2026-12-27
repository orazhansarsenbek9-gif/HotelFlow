import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useCatalogOverrides } from '../admin/CatalogOverridesContext.jsx'
import { listings } from '../../data/listings.js'
import { REVIEW_LIMIT, REVIEW_STORAGE_KEY, readReviews, indexReviews, validateReview } from './reviewState.js'

const ReviewsContext = createContext(null)
const baseIds = new Set(listings.map(item => item.id))
const EMPTY = []
function initialReviews() {
  try { return readReviews(localStorage.getItem(REVIEW_STORAGE_KEY)) } catch { return [] }
}

export function ReviewsProvider({ children }) {
  const { user } = useAuth()
  const { changes } = useCatalogOverrides()
  const [rows, setRows] = useState(initialReviews)
  const ref = useRef(rows)
  const index = useMemo(() => indexReviews(rows), [rows])
  const activeIds = useMemo(() => {
    const ids = new Set([...baseIds, ...changes.records.map(record => record.id)])
    for (const id of changes.deleted) ids.delete(id)
    return ids
  }, [changes])
  const persist = useCallback(next => {
    try { localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(next)) } catch { return 'review.storageError' }
    ref.current = next
    setRows(next)
    return null
  }, [])
  const saveReview = useCallback((listingId, rating, comment) => {
    if (user?.role !== 'traveler') return 'review.travelerOnly'
    if (!activeIds.has(listingId)) return 'detail.notFound'
    const error = validateReview(rating, comment)
    if (error) return error
    // At most one review per local account and listing. Re-save replaces it.
    const remaining = ref.current.filter(row => activeIds.has(row.listingId) && !(row.listingId === listingId && row.userId === user.id))
    if (remaining.length >= REVIEW_LIMIT) return 'review.limit'
    return persist([{ listingId, userId: user.id, rating, comment: comment.trim(), updatedAt: Date.now() }, ...remaining])
  }, [user, activeIds, persist])
  const deleteReview = useCallback(listingId => {
    if (user?.role !== 'traveler') return 'review.travelerOnly'
    return persist(ref.current.filter(row => activeIds.has(row.listingId) && !(row.listingId === listingId && row.userId === user.id)))
  }, [user, activeIds, persist])
  const getReviews = useCallback(id => index.get(id) || EMPTY, [index])
  const value = useMemo(() => ({ index, getReviews, saveReview, deleteReview }), [index, getReviews, saveReview, deleteReview])
  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>
}

export function useReviews() {
  const value = useContext(ReviewsContext)
  if (!value) throw new Error('ReviewsProvider required')
  return value
}
