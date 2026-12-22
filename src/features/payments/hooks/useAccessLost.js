import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

/** `codigo` del backend: ya no pertenece al afiliado, la sección se apagó o su rol no alcanza. */
const ACCESS_CODES = [19028, 19029, 19030]

/**
 * Si el backend rechaza un pedido porque cambió el acceso, vuelve a consultar la configuración del afiliado:
 * `AffiliateAccessGate` y la página muestran lo que corresponde (FR-002, FR-003).
 * @param {import('@/lib/api-error').ApiError | null} error
 */
export function useAccessLost(error) {
  const queryClient = useQueryClient()
  const isAccessLost = error?.status === 403 && ACCESS_CODES.includes(error.codigo)
  useEffect(() => {
    // Es la consulta de `useAffiliateAccess` (feature `auth`). Se nombra la clave sin importar la otra
    // feature (Constitución IV).
    if (isAccessLost) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isAccessLost, queryClient])
}
