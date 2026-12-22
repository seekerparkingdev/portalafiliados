import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { completePayoutData, PAYOUT_DATA_EXISTS_CODIGO } from '../api/payments.api'
import { updatePayoutData } from '../utils/update-payout-data'

/**
 * Completa los datos para cobrar que faltan. `gcTime: 0`: lo escrito no queda en la caché (FR-025).
 * @param {number} affiliateId
 */
export function useCompletePayoutData(affiliateId) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    /** @param {import('@/utils/payout-data.schema').PayoutFieldsForm} form */
    mutationFn: (form) => completePayoutData(affiliateId, form),
    gcTime: 0,
    onSuccess: async (data) => {
      await updatePayoutData(queryClient, affiliateId, data)
      // Es la consulta de Cuenta y equipo: se nombra sin importar esa feature (spec 008 D5).
      queryClient.invalidateQueries({ queryKey: ['company', affiliateId] })
    },
    onError: (error) => {
      // Otra persona cargó datos: se vuelven a pedir para mostrar solo lo que falta (A26).
      if (error?.codigo === PAYOUT_DATA_EXISTS_CODIGO) {
        return queryClient.invalidateQueries({ queryKey: ['payout-data', affiliateId] })
      }
    },
  })
  useAccessLost(mutation.error)
  return { ...mutation, isAlreadyLoaded: mutation.error?.codigo === PAYOUT_DATA_EXISTS_CODIGO }
}
