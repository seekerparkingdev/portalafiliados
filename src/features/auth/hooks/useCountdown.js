import { useCallback, useSyncExternalStore } from 'react'

const REFRESH_MS = 250

/** @param {number} endsAt */
const getSecondsLeft = (endsAt) => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))

/**
 * Segundos que faltan para una hora. Se calculan desde el reloj y no restando de a uno, porque el
 * navegador frena los temporizadores de las pestañas en segundo plano.
 * @param {number} endsAt Hora de fin, en milisegundos.
 */
export function useCountdown(endsAt) {
  const subscribe = useCallback(
    (onTick) => {
      const timer = setInterval(() => {
        onTick()
        if (getSecondsLeft(endsAt) === 0) clearInterval(timer)
      }, REFRESH_MS)
      return () => clearInterval(timer)
    },
    [endsAt],
  )

  return useSyncExternalStore(subscribe, () => getSecondsLeft(endsAt))
}
