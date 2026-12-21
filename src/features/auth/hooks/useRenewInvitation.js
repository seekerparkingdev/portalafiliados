import { useMutation } from '@tanstack/react-query'
import { renewInvitation } from '../api/invitations.api'

/**
 * Pide una invitación nueva, que llega por email.
 * @param {{ token: string, email: string }} link
 */
export function useRenewInvitation({ token, email }) {
  return useMutation({ mutationFn: () => renewInvitation({ token, email }) })
}
