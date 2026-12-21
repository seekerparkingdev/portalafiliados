import { useQuery } from '@tanstack/react-query'
import { getPayoutAccount } from '../api/payments.api'
import { useSectionDisabled } from './useSectionDisabled'

/**
 * Cuenta de cobro enmascarada, con su propia carga y error (D3, FR-021).
 * @param {number} affiliateId
 */
export function usePayoutAccount(affiliateId) {
  const result = useQuery({
    queryKey: ['payout-account', affiliateId],
    queryFn: () => getPayoutAccount(affiliateId),
  })
  useSectionDisabled(affiliateId, result.error)
  return result
}
