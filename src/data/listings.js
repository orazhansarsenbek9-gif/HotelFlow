// Fictional, deterministic fixtures. No actual accommodation, availability, or live prices.
import { destinations, stayTypes } from './destinations.js'

const citySettings = {
  almaty: { base: 25000, center: [43.2389, 76.8897] },
  astana: { base: 23000, center: [51.1694, 71.4491] },
  shymkent: { base: 16000, center: [42.3417, 69.5901] },
  aktau: { base: 20000, center: [43.6532, 51.1975] },
  turkistan: { base: 14500, center: [43.2973, 68.2518] },
}
const typeSettings = {
  hotel: { multiplier: 1, guests: [2, 3, 4], bedrooms: [1, 1, 2], amenities: ['wifi', 'breakfast'] },
  cottage: { multiplier: 2.1, guests: [4, 6, 8, 10], bedrooms: [2, 3, 4], amenities: ['kitchen', 'parking'] },
  apartment: { multiplier: 0.75, guests: [2, 3, 4, 5], bedrooms: [1, 2, 3], amenities: ['wifi', 'kitchen'] },
}

export const listings = destinations.flatMap((city, cityIndex) =>
  stayTypes.flatMap((type, typeIndex) => {
    const setting = citySettings[city.id]
    const features = typeSettings[type.id]
    return Array.from({ length: 10 }, (_, index) => {
      const number = index + 1
      const seed = cityIndex * 31 + typeIndex * 17 + index * 7
      const angle = (seed % 29) * (2 * Math.PI / 29)
      const distance = 0.006 + (index % 5) * 0.004
      return {
        id: `${city.id}-${type.id}-${String(number).padStart(2, '0')}`,
        cityId: city.id,
        typeId: type.id,
        nameKey: `listing.name.${number}`,
        descriptionKey: `listing.scene.${type.id}.${number}`,
        areaKey: `listing.area.${(seed % 5) + 1}`,
        pricePerNight: Math.round((setting.base * features.multiplier * (0.78 + (seed % 13) * 0.065)) / 500) * 500,
        rating: Number((4 + (seed % 10) / 10).toFixed(1)),
        guests: features.guests[index % features.guests.length],
        bedrooms: features.bedrooms[(index + typeIndex) % features.bedrooms.length],
        amenities: [...features.amenities],
        image: `/images/stays/${city.id}-${type.id}-${String(number).padStart(2, '0')}.webp`,
        coordinates: {
          lat: Number((setting.center[0] + Math.cos(angle) * distance).toFixed(5)),
          lng: Number((setting.center[1] + Math.sin(angle) * distance).toFixed(5)),
        },
        isDemo: true,
      }
    })
  })
)

export function selectListings(items, { cityId = '', typeId = '' } = {}) {
  return items.filter(item => (!cityId || item.cityId === cityId) && (!typeId || item.typeId === typeId))
}

export function paginateListings(items, requestedPage, pageSize = 12) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const numeric = Number(requestedPage)
  const page = Number.isSafeInteger(numeric) && numeric >= 1 ? Math.min(totalPages, numeric) : 1
  return { page, totalPages, items: items.slice((page - 1) * pageSize, page * pageSize) }
}
