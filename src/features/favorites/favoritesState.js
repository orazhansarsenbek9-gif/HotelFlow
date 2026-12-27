export const FAVORITES_STORAGE_KEY = 'hotelflow.favorites.v1'
export const COMPARE_LIMIT = 4

function cleanIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => typeof id === 'string' && /^[a-z0-9-]{1,100}$/.test(id)))] : []
}

export function normalizeSaved(value) {
  return {
    favoriteIds: cleanIds(value?.favoriteIds),
    compareIds: cleanIds(value?.compareIds).slice(0, COMPARE_LIMIT),
  }
}

export function toggleSavedId(ids, id, limit = Infinity) {
  if (ids.includes(id)) return ids.filter(item => item !== id)
  if (ids.length >= limit || !cleanIds([id]).length) return ids
  return [...ids, id]
}

export function readSaved() {
  try { return normalizeSaved(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) || 'null')) }
  catch { return normalizeSaved(null) }
}

export function selectSavedListings(items, ids) {
  const index = new Map(items.map(item => [item.id, item]))
  return ids.map(id => index.get(id)).filter(Boolean)
}
