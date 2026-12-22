import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccessLost } from '@/hooks/useAccessLost'
import { requestBankChange } from '../api/payments.api'
import { updatePayoutData } from '../utils/update-payout-data'

/**
 * Pide cambiar la CLABE o el CBU / CVU. `gcTime: 0`: la cuenta escrita no queda en la caché (FR-025).
 * @param {number} affiliateId
 */
export function useRequestBankChange(affiliateId) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    /** @param {import('../schemas/payments.schema').BankAccountForm} form */
    mutationFn: (form) => requestBankChange(affiliateId, form),
    gcTime: 0,
    onSuccess: async (data) => {
      await updatePayoutData(queryClient, affiliateId, data)
      // Es la consulta de Cuenta y equipo: se nombra sin importar esa feature (spec 008 D5).
      queryClient.invalidateQueries({ queryKey: ['company', affiliateId] })
    },
  })
  useAccessLost(mutation.error)
  return mutation
}
