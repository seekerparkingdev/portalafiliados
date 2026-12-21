import { useQuery } from '@tanstack/react-query'
import { env } from '@/config/env'
import { useSessionStore } from '@/lib/session-store'
import { getAffiliateAccess } from '../api/affiliate-access.api'

/**
 * Configuración del afiliado elegido: secciones, pausa y qué montos ve. Suma `country`, el país de la publicación,
 * porque el backend no lo manda (D28).
 * @param {import('zod').infer<typeof import('../schemas/affiliate-access.schema').affiliateAccessSchema>} access
 * @returns {import('../schemas/affiliate-access.schema').AffiliateAccess}
 */
const withCountry = (access) => ({ ...access, country: env.country })

/** Configuración del afiliado elegido. */
export function useAffiliateAccess() {
  const hasSession = useSessionStore((state) => Boolean(state.token))
  const affiliateId = useSessionStore((state) => state.selectedAffiliateId)

  return useQuery({
    queryKey: ['affiliate-access', affiliateId],
    queryFn: () => getAffiliateAccess(affiliateId),
    enabled: hasSession && Boolean(affiliateId),
    select: withCountry,
  })
}
