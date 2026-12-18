import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'

/**
 * Si Seeker apagó «Comisión y pagos» con la sesión abierta, vuelve a consultar la configuración del
 * afiliado: `AffiliateAccessGate` ve la sección apagada y lleva a `/panel` (FR-002).
 * @param {string} affiliateId
 * @param {unknown} error
 */
export function useSectionDisabled(affiliateId, error) {
  const queryClient = useQueryClient()
  const isSectionDisabled = /** @type {{ code?: string } | null} */ (error)?.code === 'SECTION_DISABLED'
  useEffect(() => {
    // ['affiliate-access', id] es la consulta de `useAffiliateAccess` (feature `auth`), que lee
    // `AffiliateAccessGate`. Se nombra la clave sin importar la otra feature (Constitución IV).
    if (isSectionDisabled) queryClient.invalidateQueries({ queryKey: ['affiliate-access', affiliateId] })
  }, [isSectionDisabled, queryClient, affiliateId])
  return isSectionDisabled
}
