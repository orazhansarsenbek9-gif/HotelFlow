import { describe, expect, it } from 'vitest'
import { calculateBookingPrice } from './bookingPrice.js'
import { addDays, isBlockedNight } from './availability.js'
const listing = { id: 'almaty-hotel-01', pricePerNight: 23000 }
const today = '2027-01-01'
describe('booking price', () => {
  it('multiplies the nightly rate by occupied nights', () => {
    expect(calculateBookingPrice(listing, today, '2027-01-04', today)).toEqual({ nights: 3, nightlyRate: 23000, total: 69000 })
  })
  it('does not quote equal, reversed, invalid or past dates', () => {
    for (const [a,b] of [[today,today], ['2027-01-04',today], ['bad',today], ['2026-12-31',today]]) expect(calculateBookingPrice(listing,a,b,today)).toBeNull()
  })
  it('does not quote unavailable nights or invalid rates', () => {
    let blocked = today
    while (!isBlockedNight(listing.id,blocked)) blocked = addDays(blocked,1)
    expect(calculateBookingPrice(listing,blocked,addDays(blocked,1),today)).toBeNull()
    expect(calculateBookingPrice({...listing,pricePerNight:-10},today,addDays(today,1),today)).toBeNull()
  })
})
