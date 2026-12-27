import { destinations, stayTypes } from '../../data/destinations.js'
import { listings } from '../../data/listings.js'

export const CATALOG_STORAGE_KEY = 'hotelflow.catalog-overrides.v1'
export const EMPTY_CHANGES = { records: [], deleted: [] }
export const AMENITIES = ['wifi', 'breakfast', 'kitchen', 'parking']
export const PLACEHOLDER = '/images/stay-placeholder.webp'
const baseIds = new Set(listings.map(x => x.id))
const images = new Set(listings.map(x => x.image))
const codes = ['kk', 'ru', 'en']
const validText = (x, max) => typeof x === 'string' && x.length <= max
const validTranslations = (x, max) => x && codes.every(code => validText(x[code], max)) && !!x.kk.trim()
export const validImage = image => typeof image === 'string' && (images.has(image) || image === PLACEHOLDER || (image.length <= 300000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)))
const integer = (x, min, max) => Number.isInteger(x) && x >= min && x <= max

export function validRecord(x) {
  return !!x && (baseIds.has(x.id) || /^local-[a-f0-9-]{36}$/.test(x.id)) &&
    destinations.some(city => city.id === x.cityId) && stayTypes.some(type => type.id === x.typeId) &&
    validTranslations(x.names, 100) && validTranslations(x.descriptions, 800) &&
    /^listing\.area\.[1-5]$/.test(x.areaKey) && integer(x.pricePerNight, 1, 9999999) &&
    integer(x.guests, 1, 100) && integer(x.bedrooms, 0, 50) &&
    Number.isFinite(x.rating) && x.rating >= 0 && x.rating <= 5 &&
    Array.isArray(x.amenities) && x.amenities.every(a => AMENITIES.includes(a)) &&
    validImage(x.image) && Number.isFinite(x.coordinates?.lat) && Number.isFinite(x.coordinates?.lng) &&
    Math.abs(x.coordinates.lat) <= 90 && Math.abs(x.coordinates.lng) <= 180
}

export function readChanges(raw) {
  try {
    const value = JSON.parse(raw)
    const deleted = Array.isArray(value?.deleted) ? [...new Set(value.deleted.filter(id => baseIds.has(id)))] : []
    const records = Array.isArray(value?.records) ? [...new Map(value.records.filter(x => validRecord(x) && !deleted.includes(x.id)).map(x => [x.id, x])).values()] : []
    return { records, deleted }
  } catch { return EMPTY_CHANGES }
}

export function localizeRecord(record, language) {
  return {
    ...record,
    nameKey: 'literal:' + (record.names[language] || record.names.kk),
    descriptionKey: 'literal:' + (record.descriptions[language] || record.descriptions.kk),
    isDemo: true,
  }
}

export function mergeCatalog(base, changes, language) {
  const override = new Map(changes.records.map(x => [x.id, localizeRecord(x, language)]))
  const deleted = new Set(changes.deleted)
  return [...base.filter(x => !deleted.has(x.id)).map(x => {
    const item = override.get(x.id) || x
    override.delete(x.id)
    return item
  }), ...override.values()]
}

export function buildRecord(values, old, id, random = Math.random) {
  const city = destinations.find(x => x.id === values.cityId)
  if (!city) return null
  const coordinates = old?.cityId === city.id ? old.coordinates : {
    lat: Number((city.center[0] + (random() - .5) * .024).toFixed(5)),
    lng: Number((city.center[1] + (random() - .5) * .024).toFixed(5)),
  }
  const record = {
    id, cityId: city.id, typeId: values.typeId, areaKey: values.areaKey,
    names: Object.fromEntries(codes.map(code => [code, values.names[code].trim()])),
    descriptions: Object.fromEntries(codes.map(code => [code, values.descriptions[code].trim()])),
    pricePerNight: Number(values.pricePerNight), guests: Number(values.guests), bedrooms: (String(values.bedrooms).trim() ? Number(values.bedrooms) : NaN),
    rating: old?.rating ?? 0, amenities: values.amenities, image: values.image, coordinates, isDemo: true,
  }
  return validRecord(record) ? record : null
}
