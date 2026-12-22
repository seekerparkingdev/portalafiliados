import { useQuery } from '@tanstack/react-query'
import { getPaymentsAttention } from '../api/settlements.api'

/**
 * Si "Pagos" lleva el punto de aviso: factura por subir, rechazada o pago no visto. Lo decide el
 * servidor y nunca lo marca para Lectura. Si falla, sin punto (D9, FR-033).
 * @param {number | undefined} affiliateId
 * @param {boolean} isEnabled Solo con «Comisión y pagos».
 */
export function usePaymentsAttention(affiliateId, isEnabled) {
  const { data } = useQuery({
    queryKey: ['payments-attention', affiliateId],
    queryFn: () => getPaymentsAttention(affiliateId),
    enabled: Boolean(affiliateId) && isEnabled,
    retry: false,
  })
  return Boolean(isEnabled && data?.hasAttention)
}
