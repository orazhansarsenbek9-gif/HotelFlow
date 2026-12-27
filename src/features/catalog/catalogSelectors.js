export function selectListings(items, { cityId = '', typeId = '' } = {}) {
  return items.filter(item => (!cityId || item.cityId === cityId) && (!typeId || item.typeId === typeId))
}

export function paginateListings(items, requestedPage, pageSize = 12) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const numeric = Number(requestedPage)
  const page = Number.isSafeInteger(numeric) && numeric >= 1 ? Math.min(totalPages, numeric) : 1
  return { page, totalPages, items: items.slice((page - 1) * pageSize, page * pageSize) }
}
