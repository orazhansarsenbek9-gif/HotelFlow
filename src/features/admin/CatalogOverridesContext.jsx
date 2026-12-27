import { createContext, useContext, useState, useRef, useCallback, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useBookings } from '../booking/BookingsContext.jsx'
import { useFavorites } from '../favorites/FavoritesContext.jsx'
import { listings } from '../../data/listings.js'
import { buildRecord, CATALOG_STORAGE_KEY, EMPTY_CHANGES, readChanges } from './catalogOverrides.js'

const CatalogContext = createContext(null)
function initial() {
  try { return readChanges(localStorage.getItem(CATALOG_STORAGE_KEY)) } catch { return EMPTY_CHANGES }
}

export function CatalogOverridesProvider({ children }) {
  const { user } = useAuth()
  const { adminBookings } = useBookings()
  const { removeSaved } = useFavorites()
  const [changes, setChanges] = useState(initial)
  const ref = useRef(changes)
  const commit = useCallback(next => {
    try { localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(next)) } catch { return 'admin.storageError' }
    ref.current = next
    setChanges(next)
    return null
  }, [])
  const saveListing = useCallback((values, id) => {
    if (user?.role !== 'owner') return 'admin.denied'
    const current = ref.current
    const old = id && !current.deleted.includes(id) && (current.records.find(x => x.id === id) || listings.find(x => x.id === id))
    if (id && !old) return 'detail.notFound'
    const record = buildRecord(values, old, id || 'local-' + crypto.randomUUID())
    if (!record) return 'admin.invalid'
    if (adminBookings.some(row => row.listingId === id && row.status === 'confirmed' &&
      (old.cityId !== record.cityId || old.typeId !== record.typeId || row.guests > record.guests))) return 'admin.activeEdit'
    return commit({ ...current, records: [...current.records.filter(x => x.id !== record.id), record] })
  }, [user, adminBookings, commit])
  const deleteListing = useCallback(id => {
    if (user?.role !== 'owner') return 'admin.denied'
    if (adminBookings.some(row => row.listingId === id && row.status === 'confirmed')) return 'admin.activeDelete'
    const current = ref.current
    const next = { records: current.records.filter(x => x.id !== id), deleted: listings.some(x => x.id === id) ? [...new Set([...current.deleted, id])] : current.deleted }
    const error = commit(next)
    if (!error) removeSaved(id)
    return error
  }, [user, adminBookings, commit, removeSaved])
  const value = useMemo(() => ({ changes, saveListing, deleteListing }), [changes, saveListing, deleteListing])
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalogOverrides() {
  const value = useContext(CatalogContext)
  if (!value) throw new Error('CatalogOverridesProvider required')
  return value
}
