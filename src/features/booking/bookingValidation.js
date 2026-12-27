// Date-only values: compare ISO calendar days, without UTC/local-time conversion.
export function localDateString(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export const emptyBooking = () => ({ name: '', email: '', arrival: '', departure: '', guests: '1', accepted: false })

export function validateBooking(values, capacity, today = localDateString()) {
  const errors = {}
  if (values.name.trim().length < 2 || values.name.length > 60) errors.name = 'booking.errorName'
  // Reserved example domains keep this a purely fictional test form.
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@example\.(com|org|net)$/i.test(values.email.trim()) || values.email.length > 120) errors.email = 'booking.errorEmail'
  if (!isCalendarDate(values.arrival) || values.arrival < today) errors.arrival = 'booking.errorArrival'
  if (!isCalendarDate(values.departure) || !isCalendarDate(values.arrival) || values.departure <= values.arrival) errors.departure = 'booking.errorDeparture'
  if (!/^\d+$/.test(values.guests) || Number(values.guests) < 1 || Number(values.guests) > capacity) errors.guests = 'booking.errorGuests'
  if (!values.accepted) errors.accepted = 'booking.errorAccepted'
  return errors
}
