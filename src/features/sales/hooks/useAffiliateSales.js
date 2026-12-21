import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateSales } from '../api/sales.api'

/**
 * Reservas y totales para los filtros y la página elegidos (D4). Mientras llegan los nuevos se
 * conservan los anteriores, como Eventos. Si Seeker apagó «Detalle por reserva» con la sesión abierta,
 * vuelve a consultar la configuración del afiliado: `AffiliateAccessGate` ve la sección apagada y lleva
 * a `/panel` (FR-003).
 * @param {number} affiliateId
 * @param {import('../schemas/sales.schema').SalesQuery} query
 * @param {{ enabled?: boolean }} [options] Sin `enabled`, espera (p. ej. al evento de la dirección).
 */
export function useAffiliateSales(affiliateId, query, { enabled = true } = {}) {
  const queryClient = useQueryClient()
  const result = useQuery({
    queryKey: ['affiliate-sales', affiliateId, query],
    queryFn: () => getAffiliateSales(affiliateId, query),
    placeholderData: keepPreviousData,
    enabled,
  })

  // Últimos datos recibidos: si falla otra combinación de filtros, los filtros y los totales siguen a la
  // vista y el error reemplaza solo la lista (fila 5 de "Qué se muestra" del plan).
  const [lastData, setLastData] = useState(/** @type {typeof result.data} */ (undefined))
  if (result.data && !result.isPlaceholderData && result.data !== lastData) setLastData(result.data)

  const isSectionDisabled = result.error?.code === 'SECTION_DISABLED'
  useEffect(() => {
    // ['affiliate-access', id] es la consulta de `useAffiliateAccess` (feature `auth`), que lee
    // `AffiliateAccessGate`. Se nombra la clave sin importar la otra feature (Constitución IV).
    if (isSectionDisabled) queryClient.invalidateQueries({ queryKey: ['affiliate-access', affiliateId] })
  }, [isSectionDisabled, queryClient, affiliateId])

  return {
    ...result,
    data: result.data ?? lastData,
    isSectionDisabled,
    // Datos de otros filtros u otra página, a la vista mientras llegan los nuevos o tras un error.
    isShowingPrevious: result.isPlaceholderData || (!result.data && Boolean(lastData)),
  }
}
