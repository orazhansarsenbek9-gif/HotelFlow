import { describe, it, expect } from 'vitest'
import { listings } from '../../data/listings.js'
import { buildRecord, mergeCatalog, readChanges, PLACEHOLDER } from './catalogOverrides.js'
import { selectMapData } from '../map/mapSelectors.js'

const input = { cityId: 'almaty', typeId: 'hotel', names: { kk: 'Жаңа орын', ru: '', en: 'New place' }, descriptions: { kk: 'Сипаттама', ru: '', en: '' }, areaKey: 'listing.area.1', pricePerNight: '40000', guests: '2', bedrooms: '1', amenities: ['wifi'], image: PLACEHOLDER }
const id = 'local-12345678-1234-1234-1234-123456789abc'
describe('catalog overrides', () => {
  it('merges new and edited records, excluding tombstones and updating the map', () => {
    const created = buildRecord(input, null, id, () => .5)
    const edited = buildRecord({ ...input, pricePerNight: '9000' }, listings[0], listings[0].id)
    const changes = readChanges(JSON.stringify({ records: [created, edited], deleted: [listings[1].id] }))
    const merged = mergeCatalog(listings, changes, 'en')
    expect(merged).toHaveLength(150)
    expect(merged.find(x => x.id === id).nameKey).toBe('literal:New place')
    expect(merged.find(x => x.id === listings[0].id).pricePerNight).toBe(9000)
    expect(selectMapData(merged, 'almaty', 'hotel').stays).toContainEqual(merged.find(x => x.id === id))
    expect(selectMapData(merged, 'almaty', 'hotel').cities[0].minPrice).toBe(9000)
  })
  it('rejects invalid fees, blank primary names and unsafe images', () => {
    expect(buildRecord({ ...input, pricePerNight: -1 }, null, id)).toBeNull()
    expect(buildRecord({ ...input, names: { ...input.names, kk: ' ' } }, null, id)).toBeNull()
    expect(buildRecord({ ...input, image: 'https://example.org/image' }, null, id)).toBeNull()
    expect(readChanges('invalid')).toEqual({ records: [], deleted: [] })
  })
})
