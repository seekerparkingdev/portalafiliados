import { changeMemberRole } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Cambia el rol de una persona activa (FR-018, FR-020).
 * @param {number} affiliateId
 */
export function useChangeMemberRole(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {{ memberId: number, role: import('../schemas/account.schema').Role }} change */
    ({ memberId, role }) => changeMemberRole(affiliateId, memberId, role),
  )
}
