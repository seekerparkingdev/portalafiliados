import { useMutation, useQueryClient } from '@tanstack/react-query'
import { savePayoutData } from '../api/payments.api'

/**
 * Completa los datos para cobrar pendientes. `gcTime: 0`: lo escrito no queda en la caché (FR-025).
 * @param {string} affiliateId
 */
export function useSavePayoutData(affiliateId) {
  const queryClient = useQueryClient()
  return useMutation({
    /** @param {import('@/utils/payout-data.schema').AnyPayoutDataForm} form */
    mutationFn: (form) => savePayoutData(affiliateId, form),
    gcTime: 0,
    // Sin esperar la recarga: la pantalla vuelve a /pagos con el aviso antes de que llegue la cuenta nueva.
    onSuccess: () => {
      for (const key of ['payout-account', 'settlements']) {
        queryClient.invalidateQueries({ queryKey: [key, affiliateId] })
      }
    },
  })
}
