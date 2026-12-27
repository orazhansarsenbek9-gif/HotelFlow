import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

export const AUTH_STORAGE_KEY = 'hotelflow.demo-session.v1'
const DEMO_USER = Object.freeze({ id: 'demo-traveler', role: 'traveler' })
const AuthContext = createContext(null)

// This is a local educational session, not a real authentication or authorization service.
function initialUser() {
  try {
    const stored = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) ?? 'null')
    return stored?.id === DEMO_USER.id && stored?.role === DEMO_USER.role ? DEMO_USER : null
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(initialUser)
  const login = useCallback(() => setUser(DEMO_USER), [])
  const logout = useCallback(() => setUser(null), [])
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      else localStorage.removeItem(AUTH_STORAGE_KEY)
    } catch { /* in-memory session remains available */ }
  }, [user])

  const value = useMemo(() => ({ user, isAuthenticated: user !== null, login, logout }), [user, login, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth requires AuthProvider')
  return context
}
