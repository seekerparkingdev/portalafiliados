import { apiClient } from '@/lib/api-client'
import { affiliateAccessSchema } from '../schemas/affiliate-access.schema'

// Contrato propuesto: specs/003-affiliate-dashboard/contracts/api.md

/**
 * @param {string} affiliateId
 * @returns {Promise<import('../schemas/affiliate-access.schema').AffiliateAccess>}
 */
export async function getAffiliateAccess(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/affiliate-access.mock')
    return mock.getAffiliateAccess(affiliateId)
  }
  const { data } = await apiClient.get(`/affiliates/${encodeURIComponent(affiliateId)}/me`)
  return affiliateAccessSchema.parse(data)
}
