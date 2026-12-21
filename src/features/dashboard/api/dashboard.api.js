import { apiClient } from '@/lib/api-client'
import { affiliateScopeSchema, dashboardSchema } from '../schemas/dashboard.schema'

// Contrato propuesto: specs/003-affiliate-dashboard/contracts/api.md

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}`

/**
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/dashboard.schema').AffiliateScope>}
 */
export async function getAffiliateScope(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/dashboard.mock')
    return mock.getAffiliateScope(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/scope`)
  return affiliateScopeSchema.parse(data)
}

/**
 * @param {{
 *   affiliateId: number,
 *   filters: import('../schemas/dashboard.schema').DashboardFilters,
 * }} request Los filtros sin valor no se envían.
 * @returns {Promise<import('../schemas/dashboard.schema').Dashboard>}
 */
export async function getDashboard({ affiliateId, filters }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/dashboard.mock')
    return mock.getDashboard({ affiliateId, filters })
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/dashboard`, {
    params: filters,
  })
  return dashboardSchema.parse(data)
}
