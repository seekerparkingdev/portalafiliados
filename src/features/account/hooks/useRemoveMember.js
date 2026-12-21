import { removeMember } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Quita el acceso de una persona activa (FR-019, FR-020).
 * @param {number} affiliateId
 */
export function useRemoveMember(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {string} memberId */
    (memberId) => removeMember(affiliateId, memberId),
  )
}
