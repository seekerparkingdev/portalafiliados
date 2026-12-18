import { useQuery } from '@tanstack/react-query'
import { getSalesScope } from '../api/sales.api'

/**
 * Venues y eventos del alcance, para los filtros (D6). Si falla, los filtros solo ofrecen "todos", como
 * Mi panel.
 * @param {string} affiliateId
 */
export function useSalesScope(affiliateId) {
  return useQuery({
    queryKey: ['sales-scope', affiliateId],
    queryFn: () => getSalesScope(affiliateId),
  })
}
