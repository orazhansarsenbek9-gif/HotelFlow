const localeCodes = { kk: 'kk-KZ', ru: 'ru-KZ', en: 'en-KZ' }

export function formatListingPrice(price, language) {
  return new Intl.NumberFormat(localeCodes[language] || 'kk-KZ', { maximumFractionDigits: 0 }).format(price)
}

export function formatListingRating(rating, language) {
  return new Intl.NumberFormat(localeCodes[language] || 'kk-KZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rating)
}
