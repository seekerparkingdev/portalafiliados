import { useQuery } from '@tanstack/react-query'
import { getSettlement } from '../api/settlements.api'
import { useSectionDisabled } from './useSectionDisabled'

/**
 * Una liquidación elegida en el historial o con `?liquidacion=` (D1, D3). Sin id no pide nada.
 * @param {number} affiliateId
 * @param {string | null} settlementId
 */
export function useSettlement(affiliateId, settlementId) {
  const result = useQuery({
    queryKey: ['settlement', affiliateId, settlementId],
    queryFn: () => getSettlement(affiliateId, settlementId),
    enabled: Boolean(settlementId),
    retry: (count, error) => error?.code !== 'NOT_FOUND' && count < 3,
  })
  useSectionDisabled(affiliateId, result.error)
  return result
}
