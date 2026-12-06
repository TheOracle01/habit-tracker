// Tiny hash router for the single page app.
//   #/            -> Today
//   #/stats       -> Stats
//   #/habit/<id>  -> Habit detail
// The hash part of a URL never reaches the server, so the page never reloads
// and it works on static hosting like GitHub Pages with no server config.

import { useEffect, useState } from 'react'

export function parseHash(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (parts[0] === 'stats') return { view: 'stats' }
  if (parts[0] === 'habit' && parts[1]) return { view: 'habit', id: decodeURIComponent(parts[1]) }
  return { view: 'today' }
}

export function navigate(path) {
  window.location.hash = path
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
