import { apiClient } from '@/lib/api-client'

/**
 * @param {{ affiliateId: string, form: import('../schemas/payout-data.schema').AnyPayoutDataForm }} input
 * @returns {Promise<import('../schemas/payout-data.schema').AnyPayoutDataSummary>}
 */
export async function savePayoutData({ affiliateId, form }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/payout-data.mock')
    return mock.savePayoutData(form)
  }
  // Incluye un archivo, así que va como multipart/form-data.
  const { data } = await apiClient.postForm(
    `/affiliates/${encodeURIComponent(affiliateId)}/payout-data`,
    form,
  )
  return data
}
