import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateEvents } from '../api/events.api'

/** `codigo` del backend: la persona ya no pertenece al afiliado, o la sección se apagó. */
const ACCESS_CODES = [19028, 19029]

/**
 * Página de eventos y totales para los filtros elegidos (D4, D18). Mientras llegan los nuevos se conservan
 * los anteriores, como Mi panel. Si perdió el acceso o la sección se apagó con la sesión abierta
 * (`isAccessLost`), vuelve a consultar la configuración: `AffiliateAccessGate` lo resuelve (FR-001).
 * @param {number} affiliateId
 * @param {import('../schemas/events.schema').EventsQuery} query
 */
export function useAffiliateEvents(affiliateId, { when, venueId, page }) {
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['affiliate-events', affiliateId, when, venueId ?? null, page],
    queryFn: () => getAffiliateEvents(affiliateId, { when, venueId, page }),
    placeholderData: keepPreviousData,
  })

  // Últimos datos recibidos y cuándo llegaron: si falla otra combinación de filtros, los filtros y los
  // totales siguen a la vista y el error reemplaza solo la lista (fila 6 de "Qué se muestra" del plan).
  const [last, setLast] = useState(/** @type {{ data: typeof query.data, receivedAt: number } | undefined} */ (undefined))
  const isCurrent = Boolean(query.data) && !query.isPlaceholderData
  if (isCurrent && (query.data !== last?.data || query.dataUpdatedAt !== last.receivedAt)) {
    setLast({ data: query.data, receivedAt: query.dataUpdatedAt })
  }

  const isAccessLost = query.error?.status === 403 && ACCESS_CODES.includes(query.error.codigo)
  useEffect(() => {
    // Es la consulta de `useAffiliateAccess` (feature `auth`). Se nombra la clave sin importar la otra
    // feature (Constitución IV).
    if (isAccessLost) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isAccessLost, queryClient])

  return {
    ...query,
    data: query.data ?? last?.data,
    /** Cuándo llegaron las cifras a la vista, en milisegundos (FR-022). */
    receivedAt: isCurrent ? query.dataUpdatedAt : last?.receivedAt,
    isAccessLost,
    // Datos de otra combinación de filtros, a la vista mientras llegan los nuevos o tras un error.
    isShowingPrevious: !isCurrent && Boolean(last),
  }
}
