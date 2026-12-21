import { apiClient } from '@/lib/api-client'
import { salesPageSchema, salesScopeSchema } from '../schemas/sales.schema'

// Contrato propuesto: specs/006-affiliate-sales/contracts/api.md. El servidor filtra, ordena, pagina y
// calcula los totales (D5).

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}`

/**
 * Filtros para la API: los que están en "todos" no se envían.
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} filters
 */
function toParams({ dateFrom, dateTo, venueId, eventId, origin, status }) {
  return {
    dateFrom,
    dateTo,
    ...(venueId && { venueId }),
    ...(eventId && { eventId }),
    ...(origin && origin !== 'all' && { origin }),
    ...(status && status !== 'all' && { status }),
  }
}

/**
 * Una página de reservas con los totales de los filtros (D4).
 * @param {number} affiliateId
 * @param {import('../schemas/sales.schema').SalesQuery} query
 * @returns {Promise<import('../schemas/sales.schema').SalesPage>}
 */
export async function getAffiliateSales(affiliateId, query) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return mock.getAffiliateSales(affiliateId, query)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/sales`, {
    params: { ...toParams(query), page: query.page },
  })
  return salesPageSchema.parse(data)
}

/**
 * Venues y eventos del alcance, para los filtros. Misma operación que Mi panel (D6).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/sales.schema').SalesScope>}
 */
export async function getSalesScope(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return mock.getSalesScope(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/scope`)
  return salesScopeSchema.parse(data)
}

/**
 * CSV con todas las reservas de los filtros, armado por el servidor (D8).
 * @param {number} affiliateId
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} filters
 * @returns {Promise<Blob>}
 */
export async function getSalesExport(affiliateId, filters) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return mock.getSalesExport(affiliateId, filters)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/sales/export.csv`, {
    params: toParams(filters),
    responseType: 'blob',
  })
  return data
}
