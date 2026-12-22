import { useEffect } from 'react'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { getDashboard } from '../api/dashboard.api'

/** `codigo` del backend: la persona ya no pertenece al afiliado. */
const NO_ACCESS_CODE = 19028

/** @param {import('@/lib/api-error').ApiError | null} error */
const isAccessLost = (error) => error?.status === 403 && error.codigo === NO_ACCESS_CODE

/**
 * @param {number} affiliateId
 * @param {import('../schemas/dashboard.schema').DashboardFilters} filters
 */
const createDashboardQuery = (affiliateId, filters) => ({
  queryKey: ['dashboard', affiliateId, filters],
  queryFn: () => getDashboard({ affiliateId, filters }),
  // La página se monta de nuevo con cada afiliado: los datos anteriores son siempre del mismo.
  placeholderData: keepPreviousData,
})

/**
 * Datos del panel. El resumen (link, saludo y pagos) sale de los filtros iniciales, así no cambia ni
 * desaparece al filtrar; los resultados, de los elegidos. Con los mismos filtros es un solo pedido.
 *
 * Si falla una actualización y ya hay cifras de esos filtros, se conservan y no se informa el error.
 * @param {{
 *   affiliateId: number,
 *   initialFilters: import('../schemas/dashboard.schema').DashboardFilters,
 *   filters: import('../schemas/dashboard.schema').DashboardFilters,
 * }} options
 */
export function useDashboard({ affiliateId, initialFilters, filters }) {
  const summary = useQuery(createDashboardQuery(affiliateId, initialFilters))
  const results = useQuery(createDashboardQuery(affiliateId, filters))

  // Con la configuración al día, AffiliateAccessGate resuelve el acceso perdido.
  const queryClient = useQueryClient()
  const hasLostAccess = isAccessLost(summary.error) || isAccessLost(results.error)
  useEffect(() => {
    if (hasLostAccess) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
  }, [hasLostAccess, queryClient])

  return {
    summary: {
      data: summary.data,
      isError: summary.isError && !summary.data,
      isFetching: summary.isFetching,
      retry: summary.refetch,
    },
    results: {
      data: results.data,
      isError: results.isError && !results.data,
      /** Estado HTTP del error (p. ej. 404), si falló sin cifras de esos filtros. */
      errorStatus: results.isError && !results.data ? results.error?.status : undefined,
      /** Cuándo llegaron las cifras, en milisegundos; sin valor mientras se ven las de otros filtros. */
      receivedAt: results.dataUpdatedAt || undefined,
      isFetching: results.isFetching,
      retry: results.refetch,
    },
  }
}
