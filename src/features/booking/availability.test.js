import { describe, expect, it } from 'vitest'
import { addDays, availabilityError, bookingEnd, isBlockedNight, monthCells, selectCalendarDay, shiftMonth } from './availability.js'
import { validateBooking } from './bookingValidation.js'

const id = 'almaty-hotel-01'
const today = '2026-12-27'

describe('demo availability', () => {
  it('handles month boundaries and leap years', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(shiftMonth('2026-12-31', 1)).toBe('2027-01-01')
    expect(monthCells('2028-02-01').filter(Boolean)).toHaveLength(29)
    expect(monthCells('2024-01-01')[0]).toBe('2024-01-01')
  })
  it('produces deterministic availability per property', () => {
    const days = monthCells('2027-01-01').filter(Boolean)
    expect(days.some(day => isBlockedNight(id, day))).toBe(true)
    expect(days.map(day => isBlockedNight(id, day))).toEqual(days.map(day => isBlockedNight(id, day)))
    expect(days.map(day => isBlockedNight(id, day))).not.toEqual(days.map(day => isBlockedNight('almaty-hotel-02', day)))
  })
  it('checks each night and allows checkout on the first blocked night', () => {
    const blocked = monthCells('2027-01-01').filter(Boolean).find(day => isBlockedNight(id, day))
    const start = addDays(blocked, -1)
    expect(availabilityError(id, start, blocked, today)).toBeNull()
    expect(availabilityError(id, start, addDays(blocked, 1), today)).toBe('booking.errorUnavailable')
    expect(selectCalendarDay(id, { arrival: '', departure: '' }, blocked, today)).toEqual({ error: 'booking.errorUnavailable' })
    expect(selectCalendarDay(id, { arrival: start, departure: '' }, blocked, today)).toEqual({ arrival: start, departure: blocked })
  })
  it('enforces date horizon and prevents long invalid ranges', () => {
    expect(availabilityError(id, today, addDays(bookingEnd(today), 1), today)).toBe('booking.errorWindow')
    expect(selectCalendarDay(id, {}, addDays(today, -1), today)).toEqual({ error: 'booking.errorWindow' })
    expect(selectCalendarDay(id, {}, bookingEnd(today), today)).toEqual({ error: 'booking.errorWindow' })
  })
  it('checks manual form entry against the same calendar', () => {
    const blocked = monthCells('2027-01-01').filter(Boolean).find(day => isBlockedNight(id, day))
    const values = { name: 'Demo Traveler', email: 'traveler@example.com', arrival: blocked, departure: addDays(blocked, 1), guests: '1', accepted: true }
    expect(validateBooking(values, 2, today, id).departure).toBe('booking.errorUnavailable')
  })
})
