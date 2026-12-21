import { useQuery } from '@tanstack/react-query'
import { verifyResetLink } from '../api/password-recovery.api'

/**
 * Comprueba el link de recuperación cada vez que se abre la pantalla (FR-031), aunque quede una comprobación
 * anterior en la caché: el link pudo usarse mientras tanto. Sin reintentos automáticos, y sin quedar en la
 * caché al salir: el token no se conserva (FR-025).
 * @param {import('../schemas/password-recovery.schema').ResetLink} link
 */
export function useVerifyResetLink({ email, token }) {
  return useQuery({
    queryKey: ['reset-link', email, token],
    queryFn: () => verifyResetLink({ email, token }),
    retry: false,
    refetchOnMount: 'always',
    refetchOnWindowFocus: false,
    gcTime: 0,
  })
}
