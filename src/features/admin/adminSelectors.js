export function summarizeAdmin(items, bookings) {
  const active = bookings.filter(row => row.status === 'confirmed')
  return { listings: items.length, active: active.length, cancelled: bookings.length - active.length, total: active.reduce((sum, row) => sum + row.total, 0) }
}
export function filterAdminListings(items, { city, type, query }, t) {
  const needle = query.trim().toLocaleLowerCase()
  return items.filter(item => (!city || item.cityId === city) && (!type || item.typeId === type) &&
    (!needle || [item.id, t(item.nameKey), t('city.' + item.cityId + '.name')].some(value => value.toLocaleLowerCase().includes(needle))))
}
export function filterAdminBookings(rows, items, { city, status }) {
  const ids = new Set(items.filter(item => !city || item.cityId === city).map(item => item.id))
  return rows.filter(row => (!city || ids.has(row.listingId)) && (!status || row.status === status))
}
