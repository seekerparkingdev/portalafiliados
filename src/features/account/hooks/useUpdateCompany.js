import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { replaceTaxCertificate, requestBankChange, updateTaxCondition } from '../api/account.api'

/** Un pedido por dato. La cuenta va última: es la que dispara el email (D16). */
const UPDATES = [
  ['tax_condition', updateTaxCondition],
  ['tax_certificate', replaceTaxCertificate],
  ['bank_account', requestBankChange],
]

/**
 * Guarda los datos que cambiaron, de a uno. Lo que falla no frena a los demás: el resultado dice qué se guardó y qué no
 * (FR-009). `gcTime: 0`: lo escrito no queda en la caché (FR-012).
 * @param {number} affiliateId
 */
export function useUpdateCompany(affiliateId) {
  const queryClient = useQueryClient()
  const queryKey = ['company', affiliateId]
  const mutation = useMutation({
    /** @param {import('@/utils/payout-data.schema').PayoutFieldsForm} changes Solo lo que cambió. */
    mutationFn: async (changes) => {
      /** @type {string[]} */
      const saved = []
      /** @type {{ field: string, error: import('@/lib/api-error').ApiError }[]} */
      const failed = []
      for (const [field, update] of UPDATES) {
        if (!changes[field]) continue
        try {
          const data = await update(affiliateId, changes[field])
          // Una consulta en curso podría traer lo de antes; si la persona ya salió, no se deja nada en la caché.
          await queryClient.cancelQueries({ queryKey })
          queryClient.setQueryData(queryKey, (current) => current && data)
          saved.push(field)
        } catch (error) {
          failed.push({ field, error })
        }
      }
      return { saved, failed }
    },
    gcTime: 0,
  })
  useAccessLost(mutation.data?.failed[0]?.error)
  return mutation
}
