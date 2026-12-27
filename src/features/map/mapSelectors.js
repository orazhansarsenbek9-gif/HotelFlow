import { destinations, stayTypes } from '../../data/destinations.js'

export function readMapParams(params) {
  const city = params.get('city')
  const type = params.get('type')
  return {
    cityId: destinations.some(item => item.id === city) ? city : '',
    typeId: stayTypes.some(item => item.id === type) ? type : '',
    listingId: params.get('listing') || '',
  }
}

export function mapParams({ cityId, typeId, listingId }) {
  const params = new URLSearchParams()
  if (cityId) params.set('city', cityId)
  if (typeId) params.set('type', typeId)
  if (cityId && listingId) params.set('listing', listingId)
  return params
}

export function selectMapData(items, cityId, typeId) {
  const filtered = items.filter(item => !typeId || item.typeId === typeId)
  return {
    cities: destinations.map(city => ({
      ...city, count: filtered.filter(item => item.cityId === city.id).length,
    })),
    stays: cityId ? filtered.filter(item => item.cityId === cityId) : [],
  }
}
