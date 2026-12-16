import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { activateAccount } from '../api/invitations.api'
import { clearSessionQueries } from './useInvitation'

/**
 * Crea la contraseña, activa la cuenta e inicia la sesión con el afiliado de la invitación.
 * @param {{ token: string, affiliateId?: string }} invitation
 */
export function useActivateAccount({ token, affiliateId }) {
  const queryClient = useQueryClient()
  const startSession = useSessionStore((state) => state.startSession)

  return useMutation({
    /** @param {import('../schemas/invitation.schema').PasswordStepForm} form */
    mutationFn: ({ password, acceptedTerms }) =>
      activateAccount({ token, password, acceptedTerms }),
    onSuccess: (session) => {
      clearSessionQueries(queryClient)
      startSession({ token: session.token, remember: false, selectedAffiliateId: affiliateId })
    },
    // No conserva la contraseña en memoria.
    gcTime: 0,
  })
}
