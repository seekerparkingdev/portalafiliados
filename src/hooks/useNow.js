import { useEffect, useState } from 'react'

const MINUTE_MS = 60_000

/** Hora actual en milisegundos; se renueva cada minuto. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const intervalId = setInterval(() => setNow(Date.now()), MINUTE_MS)
    return () => clearInterval(intervalId)
  }, [])

  return now
}
