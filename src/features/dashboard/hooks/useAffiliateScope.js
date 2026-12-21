import { useQuery } from '@tanstack/react-query'
import { getAffiliateScope } from '../api/dashboard.api'

/**
 * Venues y eventos del alcance del afiliado, para los filtros (FR-008).
 * @param {number} affiliateId
 */
export function useAffiliateScope(affiliateId) {
  return useQuery({
    queryKey: ['affiliate-scope', affiliateId],
    queryFn: () => getAffiliateScope(affiliateId),
  })
}
