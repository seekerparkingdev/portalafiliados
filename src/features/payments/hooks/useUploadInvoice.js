import { useMutation, useQueryClient } from '@tanstack/react-query'
import { uploadInvoice } from '../api/settlements.api'

/** Errores después de los que el estado de la liquidación pudo cambiar: se vuelve a pedir. */
const REFRESH_CODES = new Set(['INVOICE_LOCKED', 'FORBIDDEN_ROLE'])

/**
 * Sube o reemplaza la factura de una liquidación (D5, D6, FR-016).
 * @param {number} affiliateId
 * @param {string} settlementId
 */
export function useUploadInvoice(affiliateId, settlementId) {
  const queryClient = useQueryClient()
  const refresh = () =>
    Promise.all(
      ['settlements', 'settlement', 'payments-attention'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key, affiliateId] }),
      ),
    )

  return useMutation({
    /** @param {import('../schemas/settlements.schema').InvoiceForm} form */
    mutationFn: (form) => uploadInvoice(affiliateId, settlementId, form),
    gcTime: 0,
    onSuccess: refresh,
    onError: (error) => {
      if (REFRESH_CODES.has(error?.code)) refresh()
    },
  })
}
