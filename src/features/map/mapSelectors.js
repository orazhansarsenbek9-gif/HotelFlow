import { destinations, stayTypes } from '../../data/destinations.js'

export const mapBudgets = ['10000', '20000', '30000', '50000', '75000']

export function readMapParams(params) {
  const city = params.get('city')
  const type = params.get('type')
  const max = params.get('max')
  return {
    cityId: destinations.some(item => item.id === city) ? city : '',
    typeId: stayTypes.some(item => item.id === type) ? type : '',
    listingId: params.get('listing') || '',
    maxPrice: mapBudgets.includes(max) ? max : '',
  }
}

export function mapParams({ cityId, typeId, listingId, maxPrice }) {
  const params = new URLSearchParams()
  if (cityId) params.set('city', cityId)
  if (typeId) params.set('type', typeId)
  if (mapBudgets.includes(maxPrice)) params.set('max', maxPrice)
  if (cityId && listingId) params.set('listing', listingId)
  return params
}

export function selectMapData(items, cityId, typeId, maxPrice = '') {
  const filtered = items.filter(item => (!typeId || item.typeId === typeId)
    && (!maxPrice || item.pricePerNight <= Number(maxPrice)))
  const byCity = new Map(destinations.map(city => [city.id, []]))
  for (const item of filtered) byCity.get(item.cityId)?.push(item)
  return {
    cities: destinations.map(city => {
      const matches = byCity.get(city.id)
      return { ...city, count: matches.length,
        minPrice: matches.length ? Math.min(...matches.map(item => item.pricePerNight)) : null,
      }
    }),
    stays: byCity.get(cityId) ?? [],
  }
}
