import { getTeam, toggleMemberAccess } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Quita el acceso de una persona activa (FR-019, FR-020). La operación del backend alterna: antes se consulta el equipo,
 * para no reactivar a quien otra persona ya quitó (D17).
 * @param {number} affiliateId
 */
export function useRemoveMember(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {number} memberId */
    async (memberId) => {
      const current = (await getTeam(affiliateId)).find(({ id }) => id === memberId)
      if (current?.status === 'disabled') return current
      return toggleMemberAccess(affiliateId, memberId)
    },
  )
}
