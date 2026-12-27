import { isCalendarDate } from './dateHelpers.js'
import { addDays } from './availability.js'
export const BOOKINGS_STORAGE_KEY = 'hotelflow.bookings.v1'

export function readBookings(raw) {
  try {
    const rows = JSON.parse(raw ?? '[]')
    if (!Array.isArray(rows)) return []
    const seen = new Set()
    return rows.filter(row => {
      if (!row || typeof row.id !== 'string' || seen.has(row.id) || typeof row.ownerId !== 'string' ||
        typeof row.listingId !== 'string' || !/^[a-z0-9-]{1,100}$/.test(row.listingId) || !isCalendarDate(row.arrival) || !isCalendarDate(row.departure) ||
        row.departure <= row.arrival || !Number.isSafeInteger(row.nights) || row.nights < 1 || row.nights > 365 ||
        (Date.parse(row.departure + 'T00:00:00Z') - Date.parse(row.arrival + 'T00:00:00Z')) / 86400000 !== row.nights ||
        !Number.isSafeInteger(row.nightlyRate) || row.nightlyRate < 1 || row.total !== row.nights * row.nightlyRate ||
        !Number.isSafeInteger(row.total) || !Number.isSafeInteger(row.guests) || row.guests < 1 || row.guests > 100 ||
        !['confirmed', 'cancelled'].includes(row.status)) return false
      seen.add(row.id)
      return true
    }).slice(0, 500).map(({ id, ownerId, listingId, arrival, departure, nights, nightlyRate, total, guests, status }) => ({ id, ownerId, listingId, arrival, departure, nights, nightlyRate, total, guests, status }))
  } catch { return [] }
}
export function reservedNights(rows, listingId) {
  const result = new Set()
  for (const row of rows) if (row.listingId === listingId && row.status === 'confirmed') {
    for (let date = row.arrival; date < row.departure; date = addDays(date, 1)) result.add(date)
  }
  return result
}
