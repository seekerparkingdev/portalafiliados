import { useEffect, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/api-error'
import { saveFile } from '@/utils/download-file'
import { getSalesExportFile, getSalesExportStatus, requestSalesExport } from '../api/sales.api'

const CHECK_EVERY_MS = 3000
const MAX_WAIT_MS = 5 * 60_000

/** @param {number} ms */
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Sin conexión o falla del servidor: puede andar en la próxima consulta.
 * @param {unknown} error
 */
const isTemporary = (error) => error instanceof ApiError && (!error.status || error.status >= 500)

/**
 * Espera el CSV que el servidor prepara aparte (D17).
 * @param {number} exportId
 * @param {AbortSignal} signal Al salir de Ventas se deja de consultar.
 * @returns {Promise<Blob | null>} `null` si se dejó de esperar.
 */
async function waitForExport(exportId, signal) {
  const deadline = Date.now() + MAX_WAIT_MS
  while (Date.now() < deadline) {
    await wait(CHECK_EVERY_MS)
    if (signal.aborted) return null
    const status = await getSalesExportStatus(exportId).catch((error) => {
      // Un corte momentáneo no descarta el CSV: se vuelve a consultar.
      if (!isTemporary(error)) throw error
      return null
    })
    if (signal.aborted) return null
    if (status === 'completed') return getSalesExportFile(exportId)
    if (status === 'failed' || status === 'expired') throw new Error('No se pudo preparar el CSV')
  }
  throw new Error('El CSV tardó demasiado')
}

/**
 * Descarga el CSV de todas las reservas de los filtros, armado por el servidor, y lo guarda como
 * `ventas-<afiliado>-<desde>-<hasta>.csv` (D8, FR-020).
 * @param {number} affiliateId
 */
export function useDownloadSales(affiliateId) {
  const queryClient = useQueryClient()
  const controllerRef = useRef(/** @type {AbortController | null} */ (null))
  useEffect(() => () => controllerRef.current?.abort(), [])

  return useMutation({
    /** @param {import('../schemas/sales.schema').SalesQuery} query */
    mutationFn: async ({ page: _page, ...filters }) => {
      const controller = new AbortController()
      controllerRef.current = controller
      const result = await requestSalesExport(affiliateId, filters)
      const file = 'file' in result ? result.file : await waitForExport(result.exportId, controller.signal)
      if (!file || controller.signal.aborted) return
      const period = filters.dateFrom ? `${filters.dateFrom}-${filters.dateTo}` : 'todas-las-fechas'
      saveFile(file, `ventas-${affiliateId}-${period}.csv`)
    },
    onError: (error) => {
      if (error?.status === 403) queryClient.invalidateQueries({ queryKey: ['affiliate-access'] })
    },
  })
}
