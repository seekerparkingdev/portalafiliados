import { apiClient, unwrap } from '@/lib/api-client'
import { affiliateAccessSchema } from '../schemas/affiliate-access.schema'

// Contrato del backend: specs/001-portal-access/contracts/api.md

/**
 * @param {number} affiliateId
 * @returns {Promise<import('zod').infer<typeof affiliateAccessSchema>>}
 */
export async function getAffiliateAccess(affiliateId) {
  return affiliateAccessSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/me`)))
}
