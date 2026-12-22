import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getAffiliateSales } from '../api/sales.api'

/** `codigo` del backend: la persona ya no pertenece al afiliado, o la sección se apagó. */
const ACCESS_CODES = [19028, 19029]

/**
 * Reservas y totales para los filtros y la página elegidos (D4). Mientras llegan los nuevos se
 * conservan los anteriores, como Eventos. Si perdió el acceso o Seeker apagó «Detalle por reserva» con la
 * sesión abierta (`isAccessLost`), vuelve a consultar la configuración: `AffiliateAccessGate` lo resuelve
 * (FR-003).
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

  // Últimos datos recibidos y cuándo llegaron: si falla otra combinación de filtros, los filtros y los
  // totales siguen a la vista y el error reemplaza solo la lista (fila 5 de "Qué se muestra" del plan).
  const [last, setLast] = useState(
    /** @type {{ data: typeof result.data, receivedAt: number } | undefined} */ (undefined),
  )
  const isCurrent = Boolean(result.data) && !result.isPlaceholderData
  if (isCurrent && (result.data !== last?.data || result.dataUpdatedAt !== last.receivedAt)) {
    setLast({ data: result.data, receivedAt: result.dataUpdatedAt })
  }

  const isAccessLost = result.error?.status === 403 && ACCESS_CODES.includes(result.error.codigo)
  useEffect(() => {
    // Es la consulta de `useAffiliateAccess` (feature `auth`). Se nombra la clave sin importar la otra
    // feature (Constitución IV).
    if (isAccessLost) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [isAccessLost, queryClient])

  return {
    ...result,
    data: result.data ?? last?.data,
    /** Cuándo llegaron las cifras a la vista, en milisegundos (FR-019). */
    receivedAt: isCurrent ? result.dataUpdatedAt : last?.receivedAt,
    isAccessLost,
    // Datos de otros filtros u otra página, a la vista mientras llegan los nuevos o tras un error.
    isShowingPrevious: !isCurrent && Boolean(last),
  }
}
