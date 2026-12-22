import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

/** `codigo` del backend: ya no pertenece al afiliado, la sección se apagó o su rol no alcanza. */
const ACCESS_CODES = [19028, 19029, 19030]

/**
 * Si el backend rechazó el pedido porque cambió el acceso de la persona.
 * @param {import('@/lib/api-error').ApiError | null | undefined} error
 */
export const isAccessLostError = (error) => error?.status === 403 && ACCESS_CODES.includes(error.codigo)

/**
 * Si el backend rechaza un pedido porque cambió el acceso, vuelve a consultar la configuración del afiliado:
 * `AffiliateAccessGate` y la página muestran lo que corresponde. Lo usan Pagos (spec 007 FR-002, FR-003) y Cuenta y
 * equipo (spec 008 FR-002).
 * @param {import('@/lib/api-error').ApiError | null | undefined} error
 */
export function useAccessLost(error) {
  const queryClient = useQueryClient()
  const isAccessLost = isAccessLostError(error)
  useEffect(() => {
    // Es la consulta de `useAffiliateAccess` (feature `auth`). Se nombra la clave sin importar la otra
    // feature (Constitución IV).
    if (isAccessLost) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isAccessLost, queryClient])
}
