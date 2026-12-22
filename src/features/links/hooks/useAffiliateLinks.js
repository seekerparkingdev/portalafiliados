import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateLinks } from '../api/links.api'

/** `codigo` del backend: la persona ya no pertenece al afiliado, o la sección se apagó. */
const ACCESS_CODES = [19028, 19029]

/** @param {number} affiliateId */
export const getAffiliateLinksKey = (affiliateId) => ['affiliate-links', affiliateId]

/**
 * Links del afiliado (FR-004). Si perdió el acceso o la sección se apagó con la sesión abierta
 * (`isAccessLost`), vuelve a consultar la configuración: `AffiliateAccessGate` lo resuelve (FR-001).
 * @param {number} affiliateId
 */
export function useAffiliateLinks(affiliateId) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: getAffiliateLinksKey(affiliateId),
    queryFn: () => getAffiliateLinks(affiliateId),
  })

  const isAccessLost = query.error?.status === 403 && ACCESS_CODES.includes(query.error.codigo)
  useEffect(() => {
    // Es la consulta de `useAffiliateAccess` (feature `auth`). Se nombra la clave sin importar la otra
    // feature (Constitución IV).
    if (isAccessLost) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isAccessLost, queryClient])

  return { ...query, isAccessLost }
}
