import { resendInvitation } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Reenvía una invitación pendiente o vencida (FR-017).
 * @param {number} affiliateId
 */
export function useResendInvitation(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {string} memberId */
    (memberId) => resendInvitation(affiliateId, memberId),
  )
}
