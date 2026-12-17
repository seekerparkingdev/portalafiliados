import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { logout } from '../api/auth.api'
import { clearSessionQueries } from './useInvitation'

/** Cierra la sesión en este navegador al instante y avisa al servidor sin esperar su respuesta. */
export function useLogout() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const { token, endSession } = useSessionStore.getState()
      if (!token) return
      endSession()
      clearSessionQueries(queryClient)
      await logout(token)
    },
  })
}
