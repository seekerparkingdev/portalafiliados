import { apiClient } from '@/lib/api-client'
import { eventsSummarySchema } from '../schemas/events.schema'

// Contrato propuesto: specs/005-events-summary/contracts/api.md

/**
 * Eventos y totales del afiliado para el estado y el venue elegidos (D4).
 * @param {string} affiliateId
 * @param {import('../schemas/events.schema').EventsQuery} query
 * @returns {Promise<import('../schemas/events.schema').EventsSummary>}
 */
export async function getAffiliateEvents(affiliateId, { status, venueId }) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/events.mock')
    return mock.getAffiliateEvents(affiliateId, { status, venueId })
  }
  const { data } = await apiClient.get(`/affiliates/${encodeURIComponent(affiliateId)}/events`, {
    // Sin venue: "Todos mis venues".
    params: venueId ? { status, venueId } : { status },
  })
  return eventsSummarySchema.parse(data)
}
