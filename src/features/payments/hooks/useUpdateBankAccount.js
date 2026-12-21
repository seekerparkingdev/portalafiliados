import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePayoutAccount } from '../api/payments.api'

/**
 * Cambia la CLABE o el CBU / CVU. `gcTime: 0`: la cuenta escrita no queda en la caché (D10, FR-025).
 * @param {number} affiliateId
 */
export function useUpdateBankAccount(affiliateId) {
  const queryClient = useQueryClient()
  return useMutation({
    /** @param {{ clabe: string } | { cbu: string }} form */
    mutationFn: (form) => updatePayoutAccount(affiliateId, form),
    gcTime: 0,
    // ['company', id] es la consulta de Cuenta y equipo: se nombra sin importar esa feature (spec 008 D5).
    onSettled: () => {
      for (const key of ['payout-account', 'company']) {
        queryClient.invalidateQueries({ queryKey: [key, affiliateId] })
      }
    },
  })
}
