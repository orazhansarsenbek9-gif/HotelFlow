function isListing(item) {
  return item && typeof item.id === 'string' && typeof item.cityId === 'string' &&
    typeof item.typeId === 'string' && typeof item.nameKey === 'string' &&
    typeof item.descriptionKey === 'string' && typeof item.areaKey === 'string' &&
    Number.isFinite(item.pricePerNight) && Number.isFinite(item.rating) &&
    Number.isFinite(item.guests) && Number.isFinite(item.bedrooms) &&
    Array.isArray(item.amenities) && typeof item.image === 'string' &&
    Number.isFinite(item.coordinates?.lat) && Number.isFinite(item.coordinates?.lng)
}

export async function fetchListings({ signal } = {}) {
  const response = await fetch('/api/listings', { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  if (!Array.isArray(data?.items) || data.total !== data.items.length || !data.items.every(isListing)) {
    throw new Error('INVALID_LISTINGS_RESPONSE')
  }
  return data.items
}
