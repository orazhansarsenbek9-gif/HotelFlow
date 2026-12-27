// Local classroom accounts only. Never use personal or reused passwords.
export const ACCOUNT_STORAGE_KEY = 'hotelflow.accounts.v2'
const ITERATIONS = 210000
export const normalizeUsername = value => value.trim().normalize('NFKC').toLowerCase()
export function validUsername(value) {
  return typeof value === 'string' && /^[\p{L}\p{N}_.-]{3,32}$/u.test(value)
}
export function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= 64
}
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
const decode = value => Uint8Array.from(value.match(/../g), byte => Number.parseInt(byte, 16))
async function derive(password, salt) {
  const crypto = globalThis.crypto
  if (!crypto?.subtle) throw new Error('Web Crypto unavailable')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: decode(salt), iterations: ITERATIONS, hash: 'SHA-256' }, key, 256)
  return hex(new Uint8Array(bits))
}
export async function createAccount(username, password, role = 'traveler') {
  if (!validUsername(username) || !validPassword(password) || !['traveler', 'owner'].includes(role)) throw new Error('Invalid credentials')
  const salt = hex(globalThis.crypto.getRandomValues(new Uint8Array(16)))
  return { username, role, salt, verifier: await derive(password, salt) }
}
export async function verifyAccount(account, password) {
  if (!account || !validPassword(password)) return false
  const actual = await derive(password, account.salt)
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual.charCodeAt(i) ^ account.verifier.charCodeAt(i)
  return diff === 0
}
export function readAccounts(raw) {
  try {
    const rows = JSON.parse(raw ?? '[]')
    if (!Array.isArray(rows)) return []
    const seen = new Set()
    return rows.filter(row => {
      if (!validUsername(row?.username) || row.username !== normalizeUsername(row.username) || !/^[a-f0-9]{32}$/.test(row.salt) || !/^[a-f0-9]{64}$/.test(row.verifier) || seen.has(row.username) || (row.role !== undefined && !['traveler', 'owner'].includes(row.role))) return false
      seen.add(row.username)
      return true
    }).slice(0, 50).map(({ username, salt, verifier, role = 'traveler' }) => ({ username, salt, verifier, role }))
  } catch { return [] }
}
