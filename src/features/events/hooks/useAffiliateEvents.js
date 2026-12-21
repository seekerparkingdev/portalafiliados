import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateEvents } from '../api/events.api'

/**
 * Eventos y totales para los filtros elegidos (D4). Mientras llegan los nuevos se conservan los
 * anteriores, como Mi panel. Si la sección se apagó con la sesión abierta, vuelve a consultar la
 * configuración del afiliado: `AffiliateAccessGate` ve la sección apagada y lleva a `/panel` (FR-001).
 * @param {number} affiliateId
 * @param {import('../schemas/events.schema').EventsQuery} query
 */
export function useAffiliateEvents(affiliateId, { status, venueId }) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['affiliate-events', affiliateId, status, venueId ?? null],
    queryFn: () => getAffiliateEvents(affiliateId, { status, venueId }),
    placeholderData: keepPreviousData,
  })

  // Últimos datos recibidos: si falla otra combinación de filtros, los filtros y los totales siguen a la
  // vista y el error reemplaza solo la lista (fila 6 de "Qué se muestra" del plan).
  const [lastData, setLastData] = useState(/** @type {typeof query.data} */ (undefined))
  if (query.data && !query.isPlaceholderData && query.data !== lastData) setLastData(query.data)

  const isSectionDisabled = query.error?.code === 'SECTION_DISABLED'
  useEffect(() => {
    // ['affiliate-access', id] es la consulta de `useAffiliateAccess` (feature `auth`), que lee
    // `AffiliateAccessGate`. Se nombra la clave sin importar la otra feature (Constitución IV).
    if (isSectionDisabled) queryClient.invalidateQueries({ queryKey: ['affiliate-access', affiliateId] })
  }, [isSectionDisabled, queryClient, affiliateId])

  return {
    ...query,
    data: query.data ?? lastData,
    isSectionDisabled,
    // Datos de otra combinación de filtros, a la vista mientras llegan los nuevos o tras un error.
    isShowingPrevious: query.isPlaceholderData || (!query.data && Boolean(lastData)),
  }
}
