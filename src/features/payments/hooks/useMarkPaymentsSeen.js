import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markPaymentsSeen } from '../api/settlements.api'

/**
 * Marca como visto el pago nuevo al abrir Pagos; al terminar, vuelve a pedir el aviso (D9, FR-033).
 * @param {number} affiliateId
 */
export function useMarkPaymentsSeen(affiliateId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => markPaymentsSeen(affiliateId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['payments-attention', affiliateId] }),
  })
}
