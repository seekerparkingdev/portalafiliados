import { useMutation } from '@tanstack/react-query'
import { verifyRecoveryCode } from '../api/password-recovery.api'

/** Verifica el código. Su resultado es el permiso para cambiar la contraseña. */
export function useVerifyRecoveryCode() {
  return useMutation({
    mutationFn: verifyRecoveryCode,
    // No conserva el código ni el permiso en memoria al salir de la pantalla.
    gcTime: 0,
  })
}
