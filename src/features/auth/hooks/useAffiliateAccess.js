import { useQuery } from '@tanstack/react-query'
import { useSessionStore } from '@/lib/session-store'
import { getAffiliateAccess } from '../api/affiliate-access.api'

/** Configuración del afiliado elegido: secciones, pausa y qué montos ve. */
export function useAffiliateAccess() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const affiliateId = useSessionStore((state) => state.selectedAffiliateId)

  return useQuery({
    queryKey: ['affiliate-access', affiliateId],
    queryFn: () => getAffiliateAccess(affiliateId),
    enabled: hasSession && Boolean(affiliateId),
  })
}
