import { useMutation } from '@tanstack/react-query'
import { resetPassword } from '../api/password-recovery.api'

/** Cambia la contraseña con el permiso de la verificación. No inicia sesión. */
export function useResetPassword() {
  return useMutation({
    mutationFn: resetPassword,
    // No conserva la contraseña en memoria.
    gcTime: 0,
  })
}
