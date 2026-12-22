import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { fetchWR } from './api'



const cache = new Map()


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


const REFRESH_EVENT = 'hcm:refresh'

export function refreshAll() {
  window.dispatchEvent(new Event(REFRESH_EVENT))
}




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

  }, [key])

  useEffect(() => {
    const cached = cache.get(key)
    setState({ data: cached, error: null, loading: cached === undefined })
    load()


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