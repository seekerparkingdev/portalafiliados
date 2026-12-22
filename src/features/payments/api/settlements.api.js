import { apiClient } from '@/lib/api-client'
import {
  paymentsAttentionSchema,
  settlementSchema,
  settlementsPageSchema,
} from '../schemas/settlements.schema'

// Etapa 2 de la spec 007: guardado sin mostrarse hasta que exista el módulo Finanzas (research D19).
// Contrato propuesto: specs/007-affiliate-payments/contracts/api.md. El servidor elige la liquidación
// de la tarjeta, ordena, pagina, suma y valida las facturas (research D4, D5).

/** @param {number} affiliateId */
const affiliateUrl = (affiliateId) => `/affiliates/${encodeURIComponent(affiliateId)}`

/**
 * @param {number} affiliateId
 * @param {string} settlementId
 */
const settlementUrl = (affiliateId, settlementId) =>
  `${affiliateUrl(affiliateId)}/settlements/${encodeURIComponent(settlementId)}`

/**
 * Historial en páginas de 12, con la liquidación de la tarjeta (D3).
 * @param {number} affiliateId
 * @param {number} page
 * @returns {Promise<import('../schemas/settlements.schema').SettlementsPage>}
 */
export async function getSettlements(affiliateId, page) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.getSettlements(affiliateId, page)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/settlements`, { params: { page } })
  return settlementsPageSchema.parse(data)
}

/**
 * Una liquidación elegida en el historial o con `?liquidacion=` (D1).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @returns {Promise<import('../schemas/settlements.schema').Settlement>}
 */
export async function getSettlement(affiliateId, settlementId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.getSettlement(affiliateId, settlementId)
  }
  const { data } = await apiClient.get(settlementUrl(affiliateId, settlementId))
  return settlementSchema.parse(data)
}

/**
 * Sube o reemplaza la factura, como `multipart/form-data` (D5).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @param {import('../schemas/settlements.schema').InvoiceForm} form
 * @returns {Promise<import('../schemas/settlements.schema').Settlement>}
 */
export async function uploadInvoice(affiliateId, settlementId, form) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.uploadInvoice(affiliateId, settlementId, form)
  }
  const { data } = await apiClient.postForm(`${settlementUrl(affiliateId, settlementId)}/invoice`, form)
  return settlementSchema.parse(data)
}

/**
 * Comprobante de pago, como archivo (D12).
 * @param {number} affiliateId
 * @param {string} settlementId
 * @returns {Promise<Blob>}
 */
export async function getReceipt(affiliateId, settlementId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.getReceipt(affiliateId, settlementId)
  }
  const { data } = await apiClient.get(`${settlementUrl(affiliateId, settlementId)}/receipt`, {
    responseType: 'blob',
  })
  return data
}

/**
 * Si "Pagos" lleva el punto de aviso (D9).
 * @param {number} affiliateId
 * @returns {Promise<import('zod').infer<typeof paymentsAttentionSchema>>}
 */
export async function getPaymentsAttention(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.getPaymentsAttention(affiliateId)
  }
  const { data } = await apiClient.get(`${affiliateUrl(affiliateId)}/payments/attention`)
  return paymentsAttentionSchema.parse(data)
}

/**
 * Marca como visto el pago nuevo (D9).
 * @param {number} affiliateId
 */
export async function markPaymentsSeen(affiliateId) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const mock = await import('../mocks/settlements.mock')
    return mock.markPaymentsSeen(affiliateId)
  }
  await apiClient.post(`${affiliateUrl(affiliateId)}/payments/seen`)
}
