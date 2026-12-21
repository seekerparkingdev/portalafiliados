import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getCompany } from '../api/account.api'

/**
 * Datos de la empresa y cobro (D3). Solo con «Comisión y pagos» (FR-005). Si Seeker la apagó con la sesión
 * abierta, se vuelve a consultar la configuración y la tarjeta deja de mostrarse.
 * @param {number} affiliateId
 * @param {boolean} isEnabled
 */
export function useCompany(affiliateId, isEnabled) {
  const queryClient = useQueryClient()
  const result = useQuery({
    queryKey: ['company', affiliateId],
    queryFn: () => getCompany(affiliateId),
    enabled: isEnabled,
  })
  const isSectionDisabled = result.error?.code === 'SECTION_DISABLED'
  const isForbidden = result.error?.code === 'FORBIDDEN_ROLE'
  useEffect(() => {
    // Rol cambiado: se vuelve a pedir la configuración del afiliado (`['affiliate-access']`, de `auth`, trae el rol).
    if (isForbidden) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isForbidden, queryClient])
  useEffect(() => {
    // ['affiliate-access', id] es la consulta de `useAffiliateAccess` (feature `auth`); se nombra la clave
    // sin importar la otra feature (Constitución IV).
    if (isSectionDisabled) queryClient.invalidateQueries({ queryKey: ['affiliate-access', affiliateId] })
  }, [isSectionDisabled, queryClient, affiliateId])
  return result
}
