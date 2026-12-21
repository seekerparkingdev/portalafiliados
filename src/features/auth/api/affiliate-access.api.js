import { apiClient, unwrap } from '@/lib/api-client'
import { affiliateAccessSchema } from '../schemas/affiliate-access.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md

/**
 * @param {number} affiliateId
 * @returns {Promise<import('zod').infer<typeof affiliateAccessSchema>>}
 */
export async function getAffiliateAccess(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/affiliate-access.mock')
    return affiliateAccessSchema.parse(unwrap(await mock.getAffiliateAccess(affiliateId)))
  }
  return affiliateAccessSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/me`)))
}
