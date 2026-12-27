import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ACCOUNT_STORAGE_KEY, TEST_USERNAME, TEST_PASSWORD, readTestAccounts, validTestUsername, testUser } from '../features/auth/testAccounts.js'

export const AUTH_STORAGE_KEY = 'hotelflow.demo-session.v1'
const AuthContext = createContext(null)
function loadAccounts() {
  try { return readTestAccounts(localStorage.getItem(ACCOUNT_STORAGE_KEY)) } catch { return [] }
}
function initialUser(accounts) {
  try {
    const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')
    if (stored?.role !== 'traveler') return null
    if (stored.id === 'demo-traveler') return testUser(TEST_USERNAME)
    return accounts.includes(stored.id) ? testUser(stored.id) : null
  } catch { return null }
}

// A local classroom session; the password is deliberately public, not a security mechanism.
export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts)
  const [user, setUser] = useState(() => initialUser(accounts))
  const login = useCallback((username, password) => {
    if (password !== TEST_PASSWORD || (username !== TEST_USERNAME && !accounts.includes(username))) return false
    setUser(testUser(username))
    return true
  }, [accounts])
  const register = useCallback((username, password) => {
    if (!validTestUsername(username) || password !== TEST_PASSWORD) return 'auth.invalidRegistration'
    if (username === TEST_USERNAME || accounts.includes(username)) return 'auth.duplicate'
    if (accounts.length >= 50) return 'auth.accountLimit'
    setAccounts(previous => [...previous, username])
    setUser(testUser(username))
    return null
  }, [accounts])
  const logout = useCallback(() => setUser(null), [])
  useEffect(() => {
    try { localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accounts)) } catch { /* session remains in memory */ }
  }, [accounts])
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      else localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch { /* in-memory session remains available */ }
  }, [user])
  const value = useMemo(() => ({ user, isAuthenticated: user !== null, login, register, logout }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth requires AuthProvider')
  return context
}
