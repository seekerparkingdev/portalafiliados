import { useMutation } from '@tanstack/react-query'
import { saveFile } from '@/utils/download-file'
import { getReceipt } from '../api/payments.api'
import { getReceiptFileName } from '../utils/settlement-format'

/**
 * Descarga el comprobante de pago y lo guarda como `comprobante-<afiliado>-<período>.<pdf|jpg|png>`
 * (A21, D12, FR-020).
 * @param {string} affiliateId
 */
export function useDownloadReceipt(affiliateId) {
  return useMutation({
    /** @param {{ id: string, period: import('../schemas/payments.schema').Period }} settlement */
    mutationFn: async ({ id, period }) => {
      const blob = await getReceipt(affiliateId, id)
      saveFile(blob, getReceiptFileName({ affiliateId, period, type: blob.type }))
    },
  })
}
