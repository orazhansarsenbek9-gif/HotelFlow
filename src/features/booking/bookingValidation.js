import { isCalendarDate, localDateString } from './dateHelpers.js'
import { availabilityError, bookingEnd } from './availability.js'
export { isCalendarDate, localDateString } from './dateHelpers.js'

export const emptyBooking = () => ({ name: '', email: '', arrival: '', departure: '', guests: '1', accepted: false })

export function validateBooking(values, capacity, today = localDateString(), listingId, occupied) {
  const errors = {}
  if (values.name.trim().length < 2 || values.name.length > 60) errors.name = 'booking.errorName'
  // Reserved example domains keep this a purely fictional test form.
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@example\.(com|org|net)$/i.test(values.email.trim()) || values.email.length > 120) errors.email = 'booking.errorEmail'
  if (!isCalendarDate(values.arrival) || values.arrival < today) errors.arrival = 'booking.errorArrival'
  if (!isCalendarDate(values.departure) || !isCalendarDate(values.arrival) || values.departure <= values.arrival) errors.departure = 'booking.errorDeparture'
  if (listingId && !errors.arrival && !errors.departure) {
    if (values.arrival >= bookingEnd(today)) errors.arrival = 'booking.errorWindow'
    else {
      const problem = availabilityError(listingId, values.arrival, values.departure, today, occupied)
      if (problem) errors.departure = problem
    }
  }
  if (!/^\d+$/.test(values.guests) || Number(values.guests) < 1 || Number(values.guests) > capacity) errors.guests = 'booking.errorGuests'
  if (!values.accepted) errors.accepted = 'booking.errorAccepted'
  return errors
}
