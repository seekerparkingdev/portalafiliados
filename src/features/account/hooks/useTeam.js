import { useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { getTeam } from '../api/account.api'
import { toTeam } from '../utils/team'

/**
 * Equipo del afiliado, en el orden de la tabla. Solo se pide para Admin: Finanzas y Lectura nunca lo reciben (D2,
 * FR-002). Si le cambiaron el rol, la pantalla muestra lo de su rol nuevo (caso límite "Rol cambiado").
 * @param {number} affiliateId
 * @param {number} currentUserId
 * @param {boolean} isEnabled
 */
export function useTeam(affiliateId, currentUserId, isEnabled) {
  const result = useQuery({
    queryKey: ['team', affiliateId],
    queryFn: () => getTeam(affiliateId),
    select: useCallback((rows) => toTeam(rows, currentUserId), [currentUserId]),
    enabled: isEnabled,
  })
  useAccessLost(result.error)
  return result
}
