import { destinations, stayTypes } from '../data/destinations.js'

const cities = new Set(destinations.map(city => city.id))
const types = new Set(stayTypes.map(type => type.id))
const hasText = value => typeof value === 'string' && value.trim().length > 0

function isListing(item) {
  return item && hasText(item.id) && cities.has(item.cityId) && types.has(item.typeId) &&
    hasText(item.nameKey) && hasText(item.descriptionKey) && hasText(item.areaKey) &&
    Number.isFinite(item.pricePerNight) && item.pricePerNight > 0 &&
    Number.isFinite(item.rating) && item.rating >= 0 && item.rating <= 5 &&
    Number.isInteger(item.guests) && item.guests > 0 &&
    Number.isInteger(item.bedrooms) && item.bedrooms >= 0 &&
    Array.isArray(item.amenities) && item.amenities.every(hasText) && hasText(item.image) &&
    Number.isFinite(item.coordinates?.lat) && Math.abs(item.coordinates.lat) <= 90 &&
    Number.isFinite(item.coordinates?.lng) && Math.abs(item.coordinates.lng) <= 180
}


export async function fetchListings({ signal } = {}) {
  const response = await fetch('/api/listings', { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const data = await response.json()
  if (!Array.isArray(data?.items) || data.total !== data.items.length || !data.items.every(isListing) || new Set(data.items.map(item => item.id)).size !== data.items.length) {
    throw new Error('INVALID_LISTINGS_RESPONSE')
  }
  return data.items
}

export async function fetchListing(id, { signal } = {}) {
  const response = await fetch(`/api/listings/${encodeURIComponent(id)}`, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`)
    error.status = response.status
    throw error
  }
  const data = await response.json()
  if (!isListing(data?.item) || data.item.id !== id) throw new Error('INVALID_LISTING_RESPONSE')
  return data.item
}
