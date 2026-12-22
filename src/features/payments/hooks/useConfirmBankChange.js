import { useMutation, useQueryClient } from '@tanstack/react-query'
import { confirmBankChange } from '../api/payments.api'

/** Confirma la cuenta nueva. `gcTime: 0`: el código del link no queda en la caché (FR-025, D18). */
export function useConfirmBankChange() {
  const queryClient = useQueryClient()
  return useMutation({
    /** @param {string} token */
    mutationFn: (token) => confirmBankChange(token),
    gcTime: 0,
    onSuccess: () => {
      // La cuenta de Pagos y la de Cuenta y equipo, si había una sesión abierta en esta pestaña.
      for (const key of ['payout-data', 'company']) queryClient.invalidateQueries({ queryKey: [key] })
    },
  })
}
