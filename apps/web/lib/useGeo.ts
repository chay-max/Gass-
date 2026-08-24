import { useEffect, useState } from 'react'

/** ponytail: navigator.geolocation one-shot; no watch/permission UX. Add when map view lands. */
export function useGeo() {
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    if (!navigator.geolocation) {
      setError('unsupported')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => setError(e.message),
      { timeout: 8000 },
    )
  }, [])
  return { pos, error }
}
