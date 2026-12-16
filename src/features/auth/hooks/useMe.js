import { useQuery } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { getMe } from '../api/auth.api'

/** Usuario de la sesión, con los afiliados a los que pertenece. */
export function useMe() {
  const hasSession = useSessionStore((state) => Boolean(state.token))

  return useQuery({ queryKey: ['me'], queryFn: getMe, enabled: hasSession })
}
