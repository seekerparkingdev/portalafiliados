import { useQuery } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { getCompany } from '../api/account.api'

/**
 * Datos de la empresa y cobro (D15). Solo con «Comisión y pagos» (FR-005). Si cambió el acceso, se vuelve a consultar la
 * configuración y la tarjeta muestra lo que corresponde. No quedan en la caché al salir (FR-012).
 * @param {number} affiliateId
 * @param {boolean} isEnabled
 */
export function useCompany(affiliateId, isEnabled) {
  const result = useQuery({
    queryKey: ['company', affiliateId],
    queryFn: () => getCompany(affiliateId),
    enabled: isEnabled,
    gcTime: 0,
  })
  useAccessLost(result.error)
  return result
}
