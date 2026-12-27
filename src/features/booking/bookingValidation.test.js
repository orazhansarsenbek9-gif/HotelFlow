import { describe, expect, it } from 'vitest'
import { emptyBooking, isCalendarDate, localDateString, validateBooking } from './bookingValidation.js'

const today = '2026-12-27'
const valid = { name: 'Demo Traveler', email: 'traveler@example.com', arrival: today, departure: '2026-12-29', guests: '2', accepted: true }

describe('demo booking validation', () => {
  it('validates a fictional sample', () => expect(validateBooking(valid, 2, today)).toEqual({}))
  it('reports required fields', () => expect(Object.keys(validateBooking(emptyBooking(), 2, today))).toEqual(['name', 'email', 'arrival', 'departure', 'accepted']))
  it('rejects non-example email', () => expect(validateBooking({ ...valid, email: 'sample@invalid.test' }, 2, today).email).toBe('booking.errorEmail'))
  it('rejects past start, same-day end and excess guests', () => {
    expect(validateBooking({ ...valid, arrival: '2026-12-26' }, 2, today).arrival).toBe('booking.errorArrival')
    expect(validateBooking({ ...valid, departure: today }, 2, today).departure).toBe('booking.errorDeparture')
    expect(validateBooking({ ...valid, guests: '3' }, 2, today).guests).toBe('booking.errorGuests')
  })
  it('rejects impossible calendar dates and handles leap days', () => {
    expect(isCalendarDate('2026-02-29')).toBe(false)
    expect(isCalendarDate('2028-02-29')).toBe(true)
    expect(isCalendarDate('2026-04-31')).toBe(false)
    expect(localDateString(new Date(2026, 11, 27))).toBe(today)
  })
})
