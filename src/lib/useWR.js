import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { fetchWR } from './api'

/* ---------- simple in-memory cache ---------- */
// When you come back to a page, the last data shows instantly while fresh data loads
const cache = new Map()

/* ---------- global "is anything loading?" counter (for the spinner) ---------- */
let activeRequests = 0
const listeners = new Set()
const notify = () => listeners.forEach((fn) => fn())

function track(promise) {
  activeRequests++
  notify()
  return promise.finally(() => {
    activeRequests--
    notify()
  })
}

export function useIsFetching() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => activeRequests
  )
}

/* ---------- global refresh (the ↻ button) ---------- */
const REFRESH_EVENT = 'hcm:refresh'

export function refreshAll() {
  window.dispatchEvent(new Event(REFRESH_EVENT))
}

/* ---------- the hook ---------- */
// const { data, loading, error, refetch } = useWR('totals')
// const { data } = useWR('checklist', { inputlabel1: '4342' })
export function useWR(name, params = {}) {
  const key = JSON.stringify([name, params])
  const keyRef = useRef(key)
  keyRef.current = key

  const [state, setState] = useState(() => {
    const cached = cache.get(key)
    return { data: cached, error: null, loading: cached === undefined }
  })

  const load = useCallback(() => {
    const requestKey = key
    setState((s) => ({ ...s, error: null, loading: !cache.has(requestKey) }))

    track(fetchWR(name, params))
      .then((data) => {
        cache.set(requestKey, data)
        if (keyRef.current === requestKey) setState({ data, error: null, loading: false })
      })
      .catch((error) => {
        if (keyRef.current === requestKey) setState((s) => ({ ...s, error, loading: false }))
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    const cached = cache.get(key)
    setState({ data: cached, error: null, loading: cached === undefined })
    load()

    // refetch when the user comes back to the tab
    const onVisible = () => {
      if (!document.hidden) load()
    }

    window.addEventListener(REFRESH_EVENT, load)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.removeEventListener(REFRESH_EVENT, load)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [key, load])

  return { ...state, refetch: load }
}