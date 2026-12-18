import { useMutation } from '@tanstack/react-query'
import { saveFile } from '@/utils/download-file'
import { getSalesExport } from '../api/sales.api'

/**
 * Descarga el CSV de todas las reservas de los filtros, armado por el servidor, y lo guarda como
 * `ventas-<afiliado>-<desde>-<hasta>.csv` (D8, FR-020).
 * @param {string} affiliateId
 */
export function useDownloadSales(affiliateId) {
  return useMutation({
    /** @param {import('../schemas/sales.schema').SalesQuery} query */
    mutationFn: async ({ page: _page, ...filters }) => {
      const blob = await getSalesExport(affiliateId, filters)
      saveFile(blob, `ventas-${affiliateId}-${filters.dateFrom}-${filters.dateTo}.csv`)
    },
  })
}
