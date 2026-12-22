import { useMutation } from '@tanstack/react-query'
import { saveFile } from '@/utils/download-file'
import { getReceipt } from '../api/settlements.api'
import { getReceiptFileName } from '../utils/settlement-format'

/**
 * Descarga el comprobante de pago y lo guarda como `comprobante-<afiliado>-<período>.<pdf|jpg|png>`
 * (A21, D12, FR-020).
 * @param {number} affiliateId
 */
export function useDownloadReceipt(affiliateId) {
  return useMutation({
    /** @param {{ id: string, period: import('../schemas/settlements.schema').Period }} settlement */
    mutationFn: async ({ id, period }) => {
      const blob = await getReceipt(affiliateId, id)
      saveFile(blob, getReceiptFileName({ affiliateId, period, type: blob.type }))
    },
  })
}
