import { useCallback, useState } from 'react'
import { sharedAccessSchema } from '../schemas/shared-view.schema'

/** @param {string} token */
const getStorageKey = (token) => `seeker-partners:shared-access:${token}`

/**
 * @param {string} token
 * @returns {import('../schemas/shared-view.schema').SharedAccess | null}
 */
function readAccess(token) {
  try {
    const saved = sessionStorage.getItem(getStorageKey(token))
    if (!saved) return null

    const access = sharedAccessSchema.parse(JSON.parse(saved))
    if (Date.parse(access.expiresAt) > Date.now()) return access
  } catch {
    // Sin almacenamiento o con un permiso dañado, se pide el PIN.
  }
  removeAccess(token)
  return null
}

/** @param {string} token */
function removeAccess(token) {
  try {
    sessionStorage.removeItem(getStorageKey(token))
  } catch {
    // Sin almacenamiento disponible no hay nada que borrar.
  }
}

/**
 * Permiso de esta pestaña para ver un link con PIN. Dura hasta cerrarla o hasta que vence, y nunca
 * incluye el PIN. Quien lo usa debe montarse de nuevo si cambia el link.
 * @param {string} token
 */
export function useSharedAccess(token) {
  const [access, setAccess] = useState(() => readAccess(token))

  const saveAccess = useCallback(
    /** @param {import('../schemas/shared-view.schema').SharedAccess} newAccess */
    (newAccess) => {
      try {
        sessionStorage.setItem(getStorageKey(token), JSON.stringify(newAccess))
      } catch {
        // Sin almacenamiento disponible, el permiso dura lo que dure la página.
      }
      setAccess(newAccess)
    },
    [token],
  )

  const clearAccess = useCallback(() => {
    removeAccess(token)
    setAccess(null)
  }, [token])

  return { access, saveAccess, clearAccess }
}
