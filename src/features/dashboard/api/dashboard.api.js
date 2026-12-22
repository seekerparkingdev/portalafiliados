import { apiClient, unwrap } from '@/lib/api-client'
import { affiliateScopeSchema, dashboardSchema } from '../schemas/dashboard.schema'

// Contrato del backend: specs/003-affiliate-dashboard/contracts/api.md

/**
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/dashboard.schema').AffiliateScope>}
 */
export async function getAffiliateScope(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/dashboard.mock')
    return affiliateScopeSchema.parse(unwrap(await mock.getAffiliateScope(affiliateId)))
  }
  return affiliateScopeSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/alcance`)))
}

/**
 * Parámetros del backend. Axios no envía los que no tienen valor.
 * @param {import('../schemas/dashboard.schema').DashboardFilters} filters
 */
const toParams = ({ period, dateFrom, dateTo, groupBy, venueId, eventId, origin }) => ({
  period,
  date_from: dateFrom,
  date_to: dateTo,
  group_by: groupBy,
  venue_id: venueId,
  event_id: eventId,
  origin,
})

/**
 * @param {{
 *   affiliateId: number,
 *   filters: import('../schemas/dashboard.schema').DashboardFilters,
 * }} request
 * @returns {Promise<import('../schemas/dashboard.schema').Dashboard>}
 */
export async function getDashboard({ affiliateId, filters }) {
  const params = toParams(filters)
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/dashboard.mock')
    return dashboardSchema.parse(unwrap(await mock.getDashboard({ affiliateId, params })))
  }
  return dashboardSchema.parse(
    unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/panel`, { params })),
  )
}
