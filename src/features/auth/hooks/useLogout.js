import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { logout } from '../api/auth.api'

/** Cierra la sesión. Si el servidor falla, igual se cierra en este navegador. */
export function useLogout() {
  const queryClient = useQueryClient()
  const endSession = useSessionStore((state) => state.endSession)

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      endSession()
      queryClient.removeQueries()
    },
  })
}
