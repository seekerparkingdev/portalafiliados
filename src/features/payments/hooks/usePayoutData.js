import { useQuery } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { getPayoutData } from '../api/payments.api'

/**
 * Datos para cobrar del afiliado, con la cuenta enmascarada. No quedan en la caché al salir (FR-025).
 * @param {number} affiliateId
 * @param {boolean} isEnabled Solo Admin y Finanzas (`sees_billing_data`): Lectura no los pide (FR-003).
 */
export function usePayoutData(affiliateId, isEnabled) {
  const result = useQuery({
    queryKey: ['payout-data', affiliateId],
    queryFn: () => getPayoutData(affiliateId),
    enabled: isEnabled,
    gcTime: 0,
  })
  useAccessLost(result.error)
  return result
}
