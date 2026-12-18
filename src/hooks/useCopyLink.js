import { useCallback, useEffect, useRef, useState } from 'react'

/** Tiempo que el botón usado dice «¡Copiado!» (spec 003 FR-006, spec 004 FR-012). */
const COPIED_DURATION_MS = 2000

/**
 * @typedef {object} CopyFailure
 * @property {string} key Botón que se usó.
 * @property {string} url Dirección que no se pudo copiar, para mostrarla en el aviso.
 */

/**
 * Copia y comparte links (spec 003 D6). Lo usan Mi panel y Mis links. Recuerda qué botón copió por última vez durante 2 segundos; otra copia
 * reemplaza a la anterior. Cada botón se identifica con una clave propia (p. ej. `main-copy`).
 */
export function useCopyLink() {
  const [copiedKey, setCopiedKey] = useState(/** @type {string | null} */ (null))
  const [failure, setFailure] = useState(/** @type {CopyFailure | null} */ (null))
  const timerRef = useRef(/** @type {ReturnType<typeof setTimeout> | undefined} */ (undefined))

  useEffect(() => () => clearTimeout(timerRef.current), [])

  /**
   * @param {string} key
   * @param {string} url
   */
  const copy = useCallback(async (key, url) => {
    clearTimeout(timerRef.current)
    try {
      // Sin HTTPS o en navegadores viejos `navigator.clipboard` no existe.
      if (!navigator.clipboard) throw new Error('Clipboard API no disponible')
      await navigator.clipboard.writeText(url)
    } catch {
      setCopiedKey(null)
      setFailure({ key, url })
      return
    }
    setFailure(null)
    setCopiedKey(key)
    timerRef.current = setTimeout(() => setCopiedKey(null), COPIED_DURATION_MS)
  }, [])

  /**
   * Abre el menú del dispositivo y, si no existe o no se puede usar, copia (FR-007).
   * @param {string} key
   * @param {string} url
   */
  const share = useCallback(
    async (key, url) => {
      if (!navigator.share) {
        await copy(key, url)
        return
      }
      try {
        await navigator.share({ url })
        setFailure(null)
      } catch (error) {
        // Cerrar el menú sin elegir nada no es un error.
        if (error instanceof DOMException && error.name === 'AbortError') return
        await copy(key, url)
      }
    },
    [copy],
  )

  return { copiedKey, failure, copy, share }
}
