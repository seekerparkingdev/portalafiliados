import { apiClient, unwrap } from '@/lib/api-client'
import { salesEventsSchema, salesExportSchema, salesPageSchema, salesVenuesSchema } from '../schemas/sales.schema'

// Contrato del backend: specs/006-affiliate-sales/contracts/api.md. El servidor filtra, ordena, pagina y
// calcula los totales (D5).

const PAGE_SIZE = 50

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/portal-afiliados/${affiliateId}`

/**
 * Filtros para la API: los que están en "todos" no se envían (Axios omite los que no tienen valor).
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} filters
 */
const toParams = ({ dateFrom, dateTo, venueId, eventId, origin, status }) => ({
  date_from: dateFrom,
  date_to: dateTo,
  venue_id: venueId,
  event_id: eventId,
  origin: origin === 'all' ? undefined : origin,
  commission_status: status === 'all' ? undefined : status,
})

/**
 * Una página de reservas con los totales de los filtros (D4).
 * @param {number} affiliateId
 * @param {import('../schemas/sales.schema').SalesQuery} query
 * @returns {Promise<import('../schemas/sales.schema').SalesPage>}
 */
export async function getAffiliateSales(affiliateId, { page, ...filters }) {
  const params = { ...toParams(filters), page, per_page: PAGE_SIZE }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return salesPageSchema.parse(unwrap(await mock.getAffiliateSales(affiliateId, params)))
  }
  return salesPageSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/ventas`, { params })))
}

/**
 * Venues del alcance, para el filtro (D16).
 * @param {number} affiliateId
 * @returns {Promise<import('../schemas/sales.schema').Named[]>}
 */
export async function getSalesVenues(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return salesVenuesSchema.parse(unwrap(await mock.getSalesVenues(affiliateId))).venues
  }
  return salesVenuesSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/alcance`))).venues
}

/**
 * Eventos con reservas, para el filtro (D16).
 * @param {number} affiliateId
 * @param {number} [eventId] Se suma aunque no tenga reservas, si es de su alcance.
 * @returns {Promise<import('../schemas/sales.schema').SalesEvent[]>}
 */
export async function getSalesEvents(affiliateId, eventId) {
  const params = { event_id: eventId }
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return salesEventsSchema.parse(unwrap(await mock.getSalesEvents(affiliateId, params)))
  }
  return salesEventsSchema.parse(unwrap(await apiClient.get(`${affiliateUrl(affiliateId)}/ventas/eventos`, { params })))
}

/**
 * Pide el CSV con todas las reservas de los filtros. Si son muchas, el servidor lo prepara aparte y
 * devuelve con qué id consultarlo (D17).
 * @param {number} affiliateId
 * @param {Omit<import('../schemas/sales.schema').SalesQuery, 'page'>} filters
 * @returns {Promise<{ file: Blob } | { exportId: number }>}
 */
export async function requestSalesExport(affiliateId, filters) {
  const params = toParams(filters)
  let response
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    response = await mock.requestSalesExport(affiliateId, params)
  } else {
    response = await apiClient.get(`${affiliateUrl(affiliateId)}/ventas/exportar`, { params, responseType: 'blob' })
  }
  if (response.status !== 202) return { file: response.data }
  // Con `responseType: 'blob'` el JSON también llega como archivo.
  return { exportId: salesExportSchema.parse(JSON.parse(await response.data.text()).data).id }
}

/**
 * En qué está el CSV que se prepara aparte.
 * @param {number} exportId
 */
export async function getSalesExportStatus(exportId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return salesExportSchema.parse(unwrap(await mock.getSalesExportStatus(exportId))).estado
  }
  return salesExportSchema.parse(unwrap(await apiClient.get(`/exportaciones/${exportId}`))).estado
}

/**
 * @param {number} exportId
 * @returns {Promise<Blob>}
 */
export async function getSalesExportFile(exportId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/sales.mock')
    return (await mock.getSalesExportFile(exportId)).data
  }
  const { data } = await apiClient.get(`/exportaciones/${exportId}/descargar`, { responseType: 'blob' })
  return data
}
