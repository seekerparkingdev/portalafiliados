import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePayoutAccount } from '../api/payments.api'

/**
 * Cambia la CLABE o el CBU / CVU. `gcTime: 0`: la cuenta escrita no queda en la caché (D10, FR-025).
 * @param {string} affiliateId
 */
export function useUpdateBankAccount(affiliateId) {
  const queryClient = useQueryClient()
  return useMutation({
    /** @param {{ clabe: string } | { cbu: string }} form */
    mutationFn: (form) => updatePayoutAccount(affiliateId, form),
    gcTime: 0,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['payout-account', affiliateId] }),
  })
}
