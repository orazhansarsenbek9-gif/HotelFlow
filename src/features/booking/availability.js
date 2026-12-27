// Deterministic synthetic availability, independent of actual property inventory.
import { isCalendarDate, localDateString } from './dateHelpers.js'

export const BOOKING_WINDOW_DAYS = 365
export function addDays(value, days) {
  const date = new Date(value + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
export const bookingEnd = today => addDays(today, BOOKING_WINDOW_DAYS)

export function monthStart(value) { return value.slice(0, 7) + '-01' }
export function shiftMonth(value, amount) {
  const date = new Date(monthStart(value) + 'T00:00:00Z')
  date.setUTCMonth(date.getUTCMonth() + amount)
  return date.toISOString().slice(0, 10)
}

export function monthCells(value) {
  const start = monthStart(value)
  const end = shiftMonth(start, 1)
  const offset = (new Date(start + 'T00:00:00Z').getUTCDay() + 6) % 7
  const cells = Array(offset).fill(null)
  for (let day = start; day < end; day = addDays(day, 1)) cells.push(day)
  while (cells.length % 7) cells.push(null)
  return cells
}

export function isBlockedNight(listingId, day) {
  if (!isCalendarDate(day)) return false
  const seed = [...listingId].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 0)
  const date = new Date(day + 'T00:00:00Z')
  const offset = (seed + date.getUTCMonth() + date.getUTCFullYear()) % 6
  const number = date.getUTCDate()
  return (number >= 7 + offset && number <= 9 + offset) || (number >= 20 + offset && number <= 21 + offset)
}

// Half-open [arrival, departure): the checkout date itself is not an occupied night.
export function availabilityError(listingId, arrival, departure, today = localDateString(), occupied = new Set()) {
  if (!isCalendarDate(arrival) || !isCalendarDate(departure) || departure <= arrival) return null
  if (arrival < today || departure > bookingEnd(today)) return 'booking.errorWindow'
  for (let day = arrival; day < departure; day = addDays(day, 1)) {
    if (isBlockedNight(listingId, day) || occupied.has(day)) return 'booking.errorUnavailable'
  }
  return null
}

export function selectCalendarDay(listingId, selection, day, today = localDateString(), occupied = new Set()) {
  if (!isCalendarDate(day) || day < today || day > bookingEnd(today)) return { error: 'booking.errorWindow' }
  if (isCalendarDate(selection.arrival) && !selection.departure && day > selection.arrival) {
    const error = availabilityError(listingId, selection.arrival, day, today, occupied)
    return error ? { error } : { arrival: selection.arrival, departure: day }
  }
  if (day === bookingEnd(today)) return { error: 'booking.errorWindow' }
  if (isBlockedNight(listingId, day) || occupied.has(day)) return { error: 'booking.errorUnavailable' }
  return { arrival: day, departure: '' }
}
