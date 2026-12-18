import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateLinks } from '../api/links.api'

/** @param {string} affiliateId */
export const getAffiliateLinksKey = (affiliateId) => ['affiliate-links', affiliateId]

/**
 * Links del afiliado (FR-004). Si la sección se apagó con la sesión abierta, vuelve a consultar la
 * configuración del afiliado: `AffiliateAccessGate` ve la sección apagada y lleva a `/panel` (FR-001).
 * @param {string} affiliateId
 */
export function useAffiliateLinks(affiliateId) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: getAffiliateLinksKey(affiliateId),
    queryFn: () => getAffiliateLinks(affiliateId),
  })

  const isSectionDisabled = query.error?.code === 'SECTION_DISABLED'
  useEffect(() => {
    // ['affiliate-access', id] es la consulta de `useAffiliateAccess` (feature `auth`), que lee
    // `AffiliateAccessGate`. Se nombra la clave sin importar la otra feature (Constitución IV).
    if (isSectionDisabled) queryClient.invalidateQueries({ queryKey: ['affiliate-access', affiliateId] })
  }, [isSectionDisabled, queryClient, affiliateId])

  return query
}
