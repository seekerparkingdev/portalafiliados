import { useMutation } from '@tanstack/react-query'
import { savePayoutData } from '../api/payout-data.api'

/** @param {string | undefined} affiliateId */
export function useSavePayoutData(affiliateId) {
  return useMutation({
    /** @param {import('../schemas/payout-data.schema').PayoutDataForm} form */
    mutationFn: (form) => savePayoutData({ affiliateId, form }),
    // No conserva RFC ni CLABE en memoria.
    gcTime: 0,
  })
}
