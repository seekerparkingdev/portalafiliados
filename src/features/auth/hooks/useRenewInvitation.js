import { useMutation } from '@tanstack/react-query'
import { renewInvitation } from '../api/invitations.api'

/**
 * Pide una invitación nueva, que llega por email.
 * @param {string} token
 */
export function useRenewInvitation(token) {
  return useMutation({ mutationFn: () => renewInvitation(token) })
}
