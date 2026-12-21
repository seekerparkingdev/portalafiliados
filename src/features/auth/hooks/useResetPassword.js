import { useMutation } from '@tanstack/react-query'
import { resetPassword } from '../api/password-recovery.api'

/**
 * Cambia la contraseña con el link del email. No inicia sesión.
 * @param {import('../schemas/password-recovery.schema').ResetLink} link
 */
export function useResetPassword({ email, token }) {
  return useMutation({
    /** @param {import('../schemas/password-recovery.schema').RecoveryPasswordForm} form */
    mutationFn: (form) => resetPassword({ email, token, ...form }),
    // No conserva la contraseña en memoria.
    gcTime: 0,
  })
}
