import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { COMPARE_LIMIT, FAVORITES_STORAGE_KEY, readSaved, toggleSavedId } from './favoritesState.js'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const [saved, setSaved] = useState(readSaved)
  const toggleFavorite = useCallback(id => setSaved(old => ({ ...old, favoriteIds: toggleSavedId(old.favoriteIds, id) })), [])
  const toggleCompare = useCallback(id => setSaved(old => ({ ...old, compareIds: toggleSavedId(old.compareIds, id, COMPARE_LIMIT) })), [])
  const clearCompare = useCallback(() => setSaved(old => ({ ...old, compareIds: [] })), [])

  useEffect(() => {
    try { localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(saved)) } catch { /* storage may be disabled */ }
  }, [saved])

  const value = useMemo(() => ({ ...saved, toggleFavorite, toggleCompare, clearCompare }), [saved, toggleFavorite, toggleCompare, clearCompare])
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites requires FavoritesProvider')
  return context
}
