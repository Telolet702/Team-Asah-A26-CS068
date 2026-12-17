import { useEffect, useState } from 'react'

const query = window.matchMedia('(min-width: 768px)') // sama dengan md: di Tailwind

// true di tablet/desktop, false di HP.
export function useWide() {
  const [wide, setWide] = useState(query.matches)
  useEffect(() => {
    const update = () => setWide(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return wide
}
