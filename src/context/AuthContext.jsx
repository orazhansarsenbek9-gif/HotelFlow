import { createContext, useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react'
import { ACCOUNT_STORAGE_KEY, createAccount, readAccounts, validUsername, validPassword, verifyAccount } from '../features/auth/localAccounts.js'

export const AUTH_STORAGE_KEY = 'hotelflow.session.v2'
const AuthContext = createContext(null)
const asUser = account => ({ id: account.username, role: account.role ?? 'traveler' })
function loadAccounts() {
  try { return readAccounts(localStorage.getItem(ACCOUNT_STORAGE_KEY)) } catch { return [] }
}
function initialUser(accounts) {
  try {
    const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')
    const account = accounts.find(item => item.username === stored?.id)
    return account && stored?.role === account.role ? asUser(account) : null
  } catch { return null }
}

// Client-side learning flow, not production authentication or secure authorization.
export function AuthProvider({ children }) {
  const [accounts, setAccounts] = useState(loadAccounts)
  const accountsRef = useRef(accounts)
  const [user, setUser] = useState(() => initialUser(accounts))
  const login = useCallback(async (username, password) => {
    const account = accountsRef.current.find(item => item.username === username)
    try {
      if (!await verifyAccount(account, password)) return 'auth.invalidCredentials'
      setUser(asUser(account))
      return null
    } catch { return 'auth.cryptoUnavailable' }
  }, [])
  const register = useCallback(async (username, password, role = 'traveler') => {
    if (!['traveler', 'owner'].includes(role) || !validUsername(username) || !validPassword(password)) return 'auth.invalidRegistration'
    if (accountsRef.current.some(item => item.username === username)) return 'auth.duplicate'
    if (accountsRef.current.length >= 50) return 'auth.accountLimit'
    try {
      const account = await createAccount(username, password, role)
      if (accountsRef.current.some(item => item.username === username)) return 'auth.duplicate'
      if (accountsRef.current.length >= 50) return 'auth.accountLimit'
      accountsRef.current = [...accountsRef.current, account]
      setAccounts(accountsRef.current)
      setUser(asUser(account))
      return null
    } catch { return 'auth.cryptoUnavailable' }
  }, [])
  const logout = useCallback(() => setUser(null), [])
  useEffect(() => { try { localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(accounts)) } catch { /* in-memory fallback */ } }, [accounts])
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      else localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch { /* in-memory fallback */ }
  }, [user])
  const value = useMemo(() => ({ user, isAuthenticated: user !== null, login, register, logout }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth requires AuthProvider')
  return context
}
