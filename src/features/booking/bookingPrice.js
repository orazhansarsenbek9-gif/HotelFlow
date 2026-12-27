import { isCalendarDate } from './dateHelpers.js'
import { availabilityError } from './availability.js'

export function calculateBookingPrice(listing, arrival, departure, today, occupied) {
  if (!isCalendarDate(arrival) || !isCalendarDate(departure) || departure <= arrival || availabilityError(listing.id, arrival, departure, today, occupied)) return null
  const nights = (Date.parse(departure + 'T00:00:00Z') - Date.parse(arrival + 'T00:00:00Z')) / 86400000
  const nightlyRate = listing.pricePerNight
  if (!Number.isSafeInteger(nightlyRate) || nightlyRate <= 0 || !Number.isSafeInteger(nights * nightlyRate)) return null
  return { nights, nightlyRate, total: nights * nightlyRate }
}
