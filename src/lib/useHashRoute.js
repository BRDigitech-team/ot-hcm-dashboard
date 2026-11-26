import { useEffect, useState } from 'react'

// Simple router using the URL hash: #/overview, #/employees, #/employee/4342
function parse() {
  const hash = window.location.hash.replace(/^#\/?/, '')
  const [path, query = ''] = hash.split('?')
  const parts = path.split('/').filter(Boolean)
  return {
    page: parts[0] || 'overview',
    param: parts[1] ? decodeURIComponent(parts[1]) : null,
    query: new URLSearchParams(query),
  }
}

export function useHashRoute() {
  const [route, setRoute] = useState(parse)

  useEffect(() => {
    const onChange = () => setRoute(parse())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return route
}

export function navigate(to) {
  window.location.hash = to
}