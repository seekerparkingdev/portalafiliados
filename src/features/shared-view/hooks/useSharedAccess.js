import { useCallback, useState } from 'react'
import { z } from 'zod'

/** @param {string} token */
const getStorageKey = (token) => `seeker-partners:shared-access:${token}`

const savedAccessSchema = z.string().min(1)

/**
 * @param {string} token
 * @returns {string | null}
 */
function readAccess(token) {
  try {
    const saved = sessionStorage.getItem(getStorageKey(token))
    if (saved) return savedAccessSchema.parse(saved)
  } catch {
    // Sin almacenamiento o con un permiso dañado, se pide el PIN.
  }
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
 * Permiso de esta pestaña para ver un link con PIN. Dura hasta cerrarla; su vencimiento de 12 horas
 * lo controla el backend, que responde que falta el PIN (D3). Nunca incluye el PIN. Quien lo usa
 * debe montarse de nuevo si cambia el link.
 * @param {string} token
 */
export function useSharedAccess(token) {
  const [access, setAccess] = useState(() => readAccess(token))

  const saveAccess = useCallback(
    /** @param {string} newAccess */
    (newAccess) => {
      try {
        sessionStorage.setItem(getStorageKey(token), newAccess)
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

  // Lo borra solo del almacenamiento: la consulta sigue con el permiso rechazado hasta el próximo PIN,
  // así la pantalla no vuelve a cargar entre un pedido de PIN y el siguiente.
  const forgetAccess = useCallback(() => removeAccess(token), [token])

  return { access, saveAccess, clearAccess, forgetAccess }
}
