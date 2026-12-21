import { useQuery } from '@tanstack/react-query'
import { getPayoutData } from '../api/payout-data.api'

/**
 * Datos para cobrar ya cargados en el afiliado, para pedir solo los que faltan (FR-014, FR-037). Se piden
 * cada vez que se abre el paso 2 y no quedan en la caché al salir (FR-025).
 * @param {number} affiliateId
 */
export function usePayoutData(affiliateId) {
  return useQuery({
    queryKey: ['activation-payout-data', affiliateId],
    queryFn: () => getPayoutData(affiliateId),
    staleTime: 0,
    gcTime: 0,
  })
}
