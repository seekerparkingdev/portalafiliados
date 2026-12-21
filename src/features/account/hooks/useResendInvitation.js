import { resendInvitation } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Reenvía una invitación pendiente o vencida (FR-017).
 * @param {string} affiliateId
 */
export function useResendInvitation(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {string} memberId */
    (memberId) => resendInvitation(affiliateId, memberId),
  )
}
