import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getTeam } from '../api/account.api'

/**
 * Equipo del afiliado. Solo se pide para Admin: Finanzas y Lectura nunca lo reciben (D2, FR-002).
 * @param {number} affiliateId
 * @param {boolean} isEnabled
 */
export function useTeam(affiliateId, isEnabled) {
  const queryClient = useQueryClient()
  const result = useQuery({
    queryKey: ['team', affiliateId],
    queryFn: () => getTeam(affiliateId),
    enabled: isEnabled,
  })
  // Si le cambiaron el rol, se vuelve a pedir la configuración del afiliado (`['affiliate-access']`, de `auth`, que
  // trae el rol; se nombra la clave sin importarla) y la pantalla muestra lo de su rol nuevo (caso límite "Rol cambiado").
  const isForbidden = result.error?.code === 'FORBIDDEN_ROLE'
  useEffect(() => {
    if (isForbidden) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isForbidden, queryClient])
  return result
}
