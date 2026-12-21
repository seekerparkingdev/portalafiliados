import { useMutation } from '@tanstack/react-query'
import { savePayoutData } from '../api/payout-data.api'

/** @param {number | undefined} affiliateId */
export function useSavePayoutData(affiliateId) {
  return useMutation({
    /** @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form */
    mutationFn: (form) => savePayoutData({ affiliateId, form }),
    // No conserva los datos fiscales ni bancarios en memoria.
    gcTime: 0,
  })
}
