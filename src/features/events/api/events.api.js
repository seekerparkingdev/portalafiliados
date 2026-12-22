import { apiClient, unwrap } from '@/lib/api-client'
import { eventsSummarySchema, eventVenuesSchema } from '../schemas/events.schema'

// Contrato del backend: specs/005-events-summary/contracts/api.md

/**
 * Una página de eventos y los totales para el estado y el venue elegidos (D4, D18).
 * @param {number} affiliateId
 * @param {import('../schemas/events.schema').EventsQuery} query
 * @returns {Promise<import('../schemas/events.schema').EventsSummary>}
 */
export async function getAffiliateEvents(affiliateId, { when, venueId, page }) {
  // Axios no envía los parámetros sin valor: sin venue, "Todos mis venues".
  const params = { when, venue_id: venueId, page }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/events.mock')
    return eventsSummarySchema.parse(unwrap(await mock.getAffiliateEvents(affiliateId, params)))
  }
  return eventsSummarySchema.parse(
    unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/eventos`, { params })),
  )
}

/**
 * Venues del alcance, para el filtro (D16).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/events.schema').Named[]>}
 */
export async function getEventVenues(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/events.mock')
    return eventVenuesSchema.parse(unwrap(await mock.getEventVenues(affiliateId))).venues
  }
  return eventVenuesSchema.parse(unwrap(await apiClient.get(`/portal-afiliados/${affiliateId}/alcance`))).venues
}
