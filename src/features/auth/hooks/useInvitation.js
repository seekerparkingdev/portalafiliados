import { useQuery } from '@tanstack/react-query'
import { getInvitation } from '../api/invitations.api'

const INVITATION_KEY = 'invitation'

/**
 * Datos del enlace. No se vuelven a pedir durante la activación, porque el enlace queda usado al
 * terminar el paso 1, y no se conservan al salir.
 * @param {{ token: string, email: string }} link
 */
export function useInvitation({ token, email }) {
  return useQuery({
    queryKey: [INVITATION_KEY, token, email],
    queryFn: () => getInvitation({ token, email }),
    staleTime: Infinity,
    gcTime: 0,
  })
}

/**
 * Borra los datos de la sesión anterior sin perder la invitación que está en pantalla.
 * @param {import('@tanstack/react-query').QueryClient} queryClient
 */
export function clearSessionQueries(queryClient) {
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== INVITATION_KEY })
}
