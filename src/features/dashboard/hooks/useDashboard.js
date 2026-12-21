import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDashboard } from '../api/dashboard.api'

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
      /** Código del error de la API (p. ej. `NOT_FOUND`), si falló sin cifras de esos filtros. */
      errorCode: results.isError && !results.data ? results.error?.code : undefined,
      isFetching: results.isFetching,
      retry: results.refetch,
    },
  }
}
