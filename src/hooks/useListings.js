import { useCallback, useEffect, useState } from 'react'
import { fetchListings } from '../api/listingsApi.js'

const initialState = { status: 'loading', items: [], error: null }

export function useListings() {
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => {
    setState(initialState)
    setAttempt(previous => previous + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => {
      if (!active) return
      active = false
      controller.abort()
      setState({ status: 'error', items: [], error: 'TIMEOUT' })
    }, 10000)

    fetchListings({ signal: controller.signal })
      .then(items => {
        if (active) setState({ status: 'success', items, error: null })
      })
      .catch(error => {
        if (active && !controller.signal.aborted) setState({ status: 'error', items: [], error: error.message })
      })
      .finally(() => clearTimeout(timer))

    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [attempt])

  return { ...state, retry }
}
