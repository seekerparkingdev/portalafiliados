import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { login } from '../api/auth.api'

/** Ingresa e inicia la sesión. Recibe los datos de LoginForm. */
export function useLogin() {
  const queryClient = useQueryClient()
  const startSession = useSessionStore((state) => state.startSession)

  return useMutation({
    /** @param {import('../schemas/auth.schema').LoginForm} form */
    mutationFn: ({ email, password }) => login({ email, password }),
    onSuccess: ({ token }, { remember }) => {
      // Evita mostrar datos de una sesión anterior.
      queryClient.removeQueries()
      startSession({ token, remember })
    },
    // No conserva la contraseña en memoria al salir de la pantalla.
    gcTime: 0,
  })
}
