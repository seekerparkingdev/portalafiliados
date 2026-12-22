import { useQuery } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { getPaymentsSummary } from '../api/payments.api'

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
