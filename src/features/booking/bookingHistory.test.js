import { describe, expect, it } from 'vitest'
import { readBookings, reservedNights } from './bookingHistory.js'
import { availabilityError } from './availability.js'
const row = { id: 'id1', ownerId: 'user1', listingId: 'almaty-hotel-01', arrival: '2027-01-01', departure: '2027-01-03', nights: 2, nightlyRate: 10000, total: 20000, guests: 1, status: 'confirmed' }
describe('local booking history data', () => {
  it('loads valid rows and strips additional data', () => expect(readBookings(JSON.stringify([{ ...row, email: 'x@example.com' }, row, { ...row, id: 'bad', total: 1 }]))).toEqual([row]))
  it('blocks reserved nights but not checkout and releases cancelled dates', () => {
    expect([...reservedNights([row], row.listingId)]).toEqual(['2027-01-01', '2027-01-02'])
    expect(availabilityError(row.listingId, row.arrival, row.departure, row.arrival, reservedNights([row], row.listingId))).toBe('booking.errorUnavailable')
    expect(reservedNights([{ ...row, status: 'cancelled' }], row.listingId).size).toBe(0)
  })
  it('rejects corrupt storage', () => expect(readBookings('broken')).toEqual([]))
})

it('ignores malformed listing IDs without discarding valid bookings', () => {
  expect(readBookings(JSON.stringify([{ ...row, id: 'bad1', listingId: null }, { ...row, id: 'bad2', listingId: 123 }, { ...row, id: 'bad3', listingId: ['fake'] }, row]))).toEqual([row])
})
