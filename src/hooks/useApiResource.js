import { useCallback, useEffect, useState } from 'react'

const loading = key => ({ key, status: 'loading', data: null, error: null })

// Common request lifecycle for both catalog collections and individual listings.
export function useApiResource(load, key, enabled = true) {
  const [state, setState] = useState(() => loading(key))
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => {
    setState(loading(key))
    setAttempt(previous => previous + 1)
  }, [key])

  useEffect(() => {
    if (!enabled) return undefined
    const controller = new AbortController()
    let active = true
    setState(loading(key))
    const timer = setTimeout(() => {
      if (!active) return
      active = false
      controller.abort()
      setState({ key, status: 'error', data: null, error: new Error('TIMEOUT') })
    }, 10000)

    load(key, { signal: controller.signal })
      .then(data => {
        if (active) setState({ key, status: 'success', data, error: null })
      })
      .catch(error => {
        if (active && !controller.signal.aborted) {
          setState({ key, status: 'error', data: null, error })
        }
      })
      .finally(() => clearTimeout(timer))

    return () => {
      active = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [load, key, attempt, enabled])

  // Never show a previous listing while the next route is loading.
  const current = state.key === key ? state : loading(key)
  return { ...current, retry }
}
