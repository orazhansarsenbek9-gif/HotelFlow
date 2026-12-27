import { describe, expect, it } from 'vitest'
import { summarizeAdmin, filterAdminListings, filterAdminBookings } from './adminSelectors.js'
const items = [
  { id: 'almaty-hotel-01', cityId: 'almaty', typeId: 'hotel', nameKey: 'Mountain view' },
  { id: 'aktau-hotel-01', cityId: 'aktau', typeId: 'hotel', nameKey: 'Sea view' },
]
const rows = [
  { listingId: items[0].id, status: 'confirmed', total: 10000 },
  { listingId: items[1].id, status: 'cancelled', total: 20000 },
]
describe('owner dashboard selectors', () => {
  it('calculates active-only totals', () => expect(summarizeAdmin(items, rows)).toEqual({ listings: 2, active: 1, cancelled: 1, total: 10000 }))
  it('combines listing city type and search filters', () => expect(filterAdminListings(items, { city: 'almaty', type: 'hotel', query: 'mountain' }, key => key)).toEqual([items[0]]))
  it('filters booking by city and status', () => expect(filterAdminBookings(rows, items, { city: 'aktau', status: 'cancelled' })).toEqual([rows[1]]))
})
