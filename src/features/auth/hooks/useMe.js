import { useQuery } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { getAffiliates } from '../api/auth.api'

/** Afiliados de la persona de la sesión, cada uno con su rol y con los datos de la persona (`user`). */
export function useMe() {
  const hasSession = useSessionStore((state) => Boolean(state.token))

  return useQuery({ queryKey: ['me'], queryFn: getAffiliates, enabled: hasSession })
}
