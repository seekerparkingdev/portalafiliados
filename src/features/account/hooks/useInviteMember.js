import { inviteMember } from '../api/account.api'
import { useTeamMutation } from './useTeamMutation'

/**
 * Invita a una persona al equipo (FR-015, FR-016).
 * @param {number} affiliateId
 */
export function useInviteMember(affiliateId) {
  return useTeamMutation(
    affiliateId,
    /** @param {import('../schemas/account.schema').InviteForm} form */
    (form) => inviteMember(affiliateId, form),
  )
}
