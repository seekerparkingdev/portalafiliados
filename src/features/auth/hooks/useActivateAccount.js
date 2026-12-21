import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { activateAccount } from '../api/invitations.api'
import { clearSessionQueries } from './useInvitation'

/**
 * Activa la cuenta e inicia la sesión con el afiliado de la invitación. Si la persona ya tenía contraseña
 * (`needsPassword: false`), no la envía; la respuesta llega sin sesión y la pantalla lleva al ingreso.
 * @param {{ token: string, email: string, needsPassword: boolean }} link
 */
export function useActivateAccount({ token, email, needsPassword }) {
  const queryClient = useQueryClient()
  const startSession = useSessionStore((state) => state.startSession)

  return useMutation({
    /** @param {import('../schemas/invitation.schema').PasswordStepForm | undefined} form */
    mutationFn: (form) => activateAccount(needsPassword ? { token, email, ...form } : { token, email }),
    onSuccess: (activation) => {
      // Sin sesión: ya tenía contraseña o el ingreso la rechazaría (FR-020, FR-047).
      if (!activation.token) return
      clearSessionQueries(queryClient)
      startSession({ token: activation.token, remember: false, selectedAffiliateId: activation.affiliate.id })
    },
    // No conserva la contraseña en memoria.
    gcTime: 0,
  })
}
