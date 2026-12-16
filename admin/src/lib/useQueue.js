import { useCallback, useEffect, useRef, useState } from 'react'
import { getQueue } from './api'

const POLL_MS = 5000

// Antrean diperbarui berkala sehingga pesanan baru muncul tanpa memuat ulang halaman.
export function useQueue() {
  const [queue, setQueue] = useState(null) // null = belum pernah dimuat
  const [error, setError] = useState(null)
  const latest = useRef(0)

  const refresh = useCallback(async () => {
    const request = ++latest.current
    try {
      const data = await getQueue()
      // Abaikan jawaban lama yang datang setelah permintaan yang lebih baru.
      if (request === latest.current) {
        setQueue(data)
        setError(null)
      }
    } catch (err) {
      if (request === latest.current) setError(err.message)
    }
  }, [])

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, POLL_MS)
    return () => clearInterval(timer)
  }, [refresh])

  const remove = useCallback((id) => setQueue((q) => q?.filter((o) => o.id !== id) ?? q), [])

  return { queue, error, refresh, remove }
}
