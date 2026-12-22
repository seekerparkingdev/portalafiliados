import { useQuery } from '@tanstack/react-query'
import { getPaymentsSummary } from '../api/payments.api'
import { useAccessLost } from './useAccessLost'

/**
 * Montos de las comisiones (FR-034).
 * @param {number} affiliateId
 * @param {boolean} isEnabled Solo si el afiliado ve su comisión.
 */
export function usePaymentsSummary(affiliateId, isEnabled) {
  const result = useQuery({
    queryKey: ['payments-summary', affiliateId],
    queryFn: () => getPaymentsSummary(affiliateId),
    enabled: isEnabled,
  })
  useAccessLost(result.error)
  return result
}
