// Public classroom fixtures only. Never use these credentials for a real account.
export const TEST_USERNAME = 'test-traveler'
export const TEST_PASSWORD = 'HotelFlow123!'
export const ACCOUNT_STORAGE_KEY = 'hotelflow.test-accounts.v1'
export function validTestUsername(value) {
  return typeof value === 'string' && /^test-[a-z0-9][a-z0-9-]{1,23}$/.test(value)
}
export function readTestAccounts(raw) {
  try {
    const rows = JSON.parse(raw ?? '[]')
    return Array.isArray(rows) ? [...new Set(rows.filter(validTestUsername).filter(name => name !== TEST_USERNAME))].slice(0, 50) : []
  } catch { return [] }
}
export function testUser(username) {
  return { id: username === TEST_USERNAME ? 'demo-traveler' : username, role: 'traveler' }
}
