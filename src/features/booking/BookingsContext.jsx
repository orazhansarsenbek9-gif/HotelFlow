import { createContext, useCallback, useContext, useMemo, useState, useRef } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { BOOKINGS_STORAGE_KEY, readBookings, reservedNights } from './bookingHistory.js'
import { calculateBookingPrice } from './bookingPrice.js'
import { validateBooking } from './bookingValidation.js'
const BookingsContext = createContext(null)
function initial() {
  try { return readBookings(localStorage.getItem(BOOKINGS_STORAGE_KEY)) } catch { return [] }
}
export function BookingsProvider({ children }) {
  const { user } = useAuth()
  const [rows, setRows] = useState(initial)
  const rowsRef = useRef(rows)
  const commit = useCallback(next => {
    try { localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(next)) } catch { return false }
    rowsRef.current = next
    setRows(next)
    return true
  }, [])
  const add = useCallback((listing, values, today) => {
    if (!user || rowsRef.current.length >= 500) return null
    const occupied = reservedNights(rowsRef.current, listing.id)
    if (Object.keys(validateBooking(values, listing.guests, today, listing.id, occupied)).length) return null
    const quote = calculateBookingPrice(listing, values.arrival, values.departure, today, occupied)
    if (!quote) return null
    const row = { id: globalThis.crypto.randomUUID(), ownerId: user.id, listingId: listing.id, arrival: values.arrival, departure: values.departure, guests: Number(values.guests), ...quote, status: 'confirmed' }
    return commit([row, ...rowsRef.current]) ? row : null
  }, [user, commit])
  const cancel = useCallback(id => {
    if (!user) return false
    return commit(rowsRef.current.map(row => row.id === id && row.ownerId === user.id && row.status === 'confirmed' ? { ...row, status: 'cancelled' } : row))
  }, [user, commit])
  const ownerCancel = useCallback(id => {
    if (user?.role !== 'owner') return false
    return commit(rowsRef.current.map(row => row.id === id && row.status === 'confirmed' ? { ...row, status: 'cancelled' } : row))
  }, [user, commit])
  const value = useMemo(() => ({ history: rows.filter(row => row.ownerId === user?.id), add, cancel, adminBookings: user?.role === 'owner' ? rows.map(({ id, listingId, arrival, departure, nights, guests, total, status }) => ({ id, listingId, arrival, departure, nights, guests, total, status })) : [], ownerCancel, occupiedFor: listingId => reservedNights(rows, listingId) }), [rows, user, add, cancel, ownerCancel])
  return <BookingsContext.Provider value={value}>{children}</BookingsContext.Provider>
}
export function useBookings() {
  const context = useContext(BookingsContext)
  if (!context) throw new Error('useBookings requires BookingsProvider')
  return context
}
