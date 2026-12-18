import { useCallback, useEffect, useRef, useState } from 'react'

/** Tiempo que el botón dice «¡Copiado!», como en Mi panel y Mis links. */
const COPIED_DURATION_MS = 2000

/**
 * Copia un texto: «¡Copiado!» 2 segundos o, si no se puede, `hasFailed` (D11, A12).
 */
export function useCopyText() {
  const [isCopied, setIsCopied] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const timerRef = useRef(/** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined))

  useEffect(() => () => clearTimeout(timerRef.current), [])

  /** @param {string} text */
  const copy = useCallback(async (text) => {
    clearTimeout(timerRef.current)
    try {
      // Sin HTTPS o en navegadores viejos `navigator.clipboard` no existe.
      if (!navigator.clipboard) throw new Error('Clipboard API no disponible')
      await navigator.clipboard.writeText(text)
    } catch {
      setIsCopied(false)
      setHasFailed(true)
      return
    }
    setHasFailed(false)
    setIsCopied(true)
    timerRef.current = setTimeout(() => setIsCopied(false), COPIED_DURATION_MS)
  }, [])

  return { isCopied, hasFailed, copy }
}
